**Date:** 2026-07-20
**Status:** Implemented and deployed

---

## Summary

The Slicing page was not slow simply because the image files were large. Several problems overlapped at once.

- Displaying a single thumbnail took another trip through the API server.
- The list generated large numbers of original and preview URLs that were not needed yet.
- Clicking an image re-queried up to 100 slices instead of the one that was selected.
- Full size images were used for preview purposes.
- A deferred-field N+1 query could occur in the backend ORM.
- The browser could not efficiently distinguish offscreen images from onscreen ones.
- The size of the detail view image container was ambiguous, so images could appear cropped.

These were solved under one principle.

> Deliver only images at the size the current screen needs, only as many as it needs, over the shortest path.

In the end the list delivers only small thumbnails directly, and clicking fetches only the medium sized preview for that one slice. The original is used only for downloads or when a fallback is needed.

---

## 1. How the previous structure worked

The old thumbnail loading flow looked roughly like this.

```text
APP
  → request the DentalMon API thumbnail endpoint
  → verify user permissions
  → look up the slicing in the database
  → generate an S3 presigned URL
  → respond with an HTTP 302 redirect
  → the APP follows the redirect to Object Storage
  → the actual image downloads
```

In other words, fetching one thumbnail went through the backend one more time instead of going straight to image storage.

With 100 thumbnails, that flow repeats up to 100 times.

```text
for 100 thumbnails
- 100 API requests
- 100 authentication passes
- 100 database lookups
- 100 redirects
- 100 Spaces image requests
```

Browsers do not issue unlimited concurrent requests. They cap requests per origin and queue the rest, so the first few images appear while the later thumbnails stay in a skeleton state.

With even slight network latency, these costs repeat per image.

- APP to API latency
- API authentication and database latency
- API to APP redirect latency
- APP to Spaces latency
- The Spaces image transfer time

Individual requests were not terribly slow, but the structure made the whole screen very slow as thumbnail counts grew.

---

## 2. The problem of using originals as previews

A slicing original can have a large resolution. Yet the list displays it at roughly `128 × 128px`, and even the detail preview only shows it at about monitor size.

Suppose the original image looks like this.

```text
original image: 4,000 × 6,000px
actual thumbnail display area: 128 × 128px
```

The browser then has to download and decode an image thousands of pixels wide in order to display it in a 128px box.

That carries three costs.

1. The data that must cross the network is large.
2. The browser has to decode a large image.
3. The decoded image has to be scaled back down to 128px for rendering.

The structure consumed browser memory and CPU alongside the network.

---

## 3. Splitting images into three purposes

Image storage was changed to generate three versions.

| Kind | Maximum size | Purpose |
|---|---:|---|
| Thumbnail | 320 × 320 | The Slicing list |
| Preview | 1600 × 1600 | The detail view after a click |
| Original | Kept as is | Download and fallback |

The backend uses Python's Pillow.

```python
image = ImageOps.exif_transpose(source).convert("RGB")
image.thumbnail(max_size, Image.Resampling.LANCZOS)

image.save(
    destination,
    "JPEG",
    quality=quality,
    optimize=True,
    progressive=True,
)
```

The applied settings:

```text
Thumbnail
- maximum 320 × 320
- JPEG quality 82
- optimize=True
- progressive=True

Preview
- maximum 1600 × 1600
- JPEG quality 88
- optimize=True
- progressive=True
```

`ImageOps.exif_transpose` applies the EXIF orientation of images produced by phones and scanners to the actual pixel orientation. Without handling it, thumbnails and previews can be generated rotated.

`LANCZOS` is a resampling method with good downscaling quality.

The roles ended up separated like this.

- The list downloads only the small thumbnail.
- A click downloads the medium sized preview.
- The true original is used only when the user downloads it or a preview fallback is needed.

This change cut transfer volume and browser image decoding cost substantially.

---

## 4. Removing the API proxy and connecting straight to Spaces

New slicing files are stored at paths like these.

```text
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/original.png
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/thumbnail.jpg
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/preview.jpg
```

The key part is `random_uuid`.

Existing S3 keys could include original filenames or patient related names. Returning such a key directly as a presigned URL can expose a sensitive name in the URL.

So storage version 2 keeps the following out of S3 keys.

- Patient names
- Original filenames
- Slice names
- Insurer names

It uses an opaque path based on a random UUID instead. Because sensitive information was removed from the key itself, the backend can safely return short lived presigned URLs for private S3 objects.

The current slicing media URL lifetime is 15 minutes.

```python
SLICING_URL_TTL_SECONDS = 900
```

The S3 objects themselves remain private. A user who receives a URL can access the object only for a limited time. A private CDN was out of scope this time.

### The new thumbnail flow

```text
APP
  → call the list API
  ← receive thumbnail presigned URLs

APP
  → download thumbnails directly from Object Storage
```

The API thumbnail endpoint is no longer called once per image. The following steps disappeared from individual thumbnail requests.

```text
API authentication
→ database re-lookup
→ presigned URL generation
→ HTTP 302 redirect
```

The URL arrives once from the list API, and the image files come straight from Spaces.

```text
before:
APP → API → DB → 302 redirect → Spaces

now:
APP → Spaces
```

To be precise, list data and accessible signed URLs still have to be fetched once from the API, but the bytes of individual thumbnail files no longer pass through the API server.

---

## 5. The problem of generating every original and preview URL in the list

Even after the backend optimization, the frontend list request still carried this option.

```text
include_urls=1
```

With that option, the backend generated three URLs per slice.

```text
thumbnail_url
preview_url
image_url
```

But the Slicing list genuinely needs only `thumbnail_url`.

One page currently shows the 5 most recent PDFs, and a single PDF can contain up to 100 slices, so the worst case is this.

```text
5 PDFs × 100 slices = 500 slices
```

Previously up to this many URLs could be created for those 500.

```text
500 × 3 URLs = 1,500 presigned URLs
```

Generating a presigned URL is not a network request to S3. It is the backend signing a URL locally. But these costs still occur.

- URL signature computation
- Building long presigned URL strings
- Increased serializer throughput
- A larger JSON response
- Higher JSON parsing cost in the browser
- Storing URLs in memory that will never be used

So `include_urls=1` was removed from list requests.

The list now receives only this.

```text
slice metadata
thumbnail_url
```

And the URL for a single slice is requested only when the user actually clicks that slice.

This is the lazy hydration, or on-demand hydration, pattern. List objects carry minimal information, and an individual object is filled in at the moment its detail data is needed.

---

## 6. The problem of re-fetching 100 items on click

The old detail view behaved like this even though the user clicked exactly one slice.

```text
re-query up to 100 slices of the current PDF
→ search the response for the clicked slice ID
→ use that slice's URL
```

One image was needed and up to 100 slicing records came back.

The old frontend logic conceptually looked like this.

```javascript
fetchSlicedImages(0, 1, 100, parentFile.id, {
    includeUrls: true,
});
```

That request could trigger database serialization and presigned URL generation for up to 100 slices.

So an endpoint that fetches exactly one slice was added.

```text
GET /pdfs/slicing/{slicing_uuid}/media/
```

It takes one slicing UUID and returns only this.

```json
{
  "uuid": "...",
  "thumbnail_url": "...",
  "preview_url": "...",
  "image_url": "..."
}
```

The new click flow:

```text
the user clicks a thumbnail
→ a media API request with the one clicked slice UUID
→ one database row lookup
→ the preview URL is returned
→ the APP downloads the 1600px preview from Spaces
```

A structure that re-queried up to 100 items to view one became a single lookup. This is the main reason the `Loading preview...` time after a click dropped so sharply.

---

## 7. Removing backend N+1 queries

The list API itself also had a Django ORM N+1 problem.

After fetching the `PDF` list, additional queries could fire while the serializer read each PDF's slicing or insurance company information.

The problem is especially acute when `.only()` is used inside `Prefetch` without including every field the serializer needs. If the queryset never fetched `uuid` but the serializer reads `uuid`, Django can run an extra query per slice to load that deferred field.

```text
1 query for the PDF list
1 query for the slicing prefetch
N queries to read the missing fields
```

That is a deferred-field N+1.

After the fix, the prefetch queryset explicitly includes every field the serializer uses.

```text
id
uuid
slice_id
variant
s3_image_key
thumbnail_s3_key
preview_s3_key
storage_version
pdf_id
```

Relations and counts use these ORM features.

- `select_related("insurance_company")`
- `Prefetch(...)`
- `Exists(...)`
- `Subquery(...)`
- `Count(...)`
- `defer(...)` on large JSON fields

So the structure where a growing slice count added a database query per slice is gone.

```text
before:
query count could grow along with the data

now:
a bounded query structure centered on the PDF lookup plus the needed slicing prefetch
```

Removing an N+1 can look like a small difference locally, but on a real server where database latency exists the difference is large.

---

## 8. Reusing the S3 client and presigned URLs

The backend reuses the S3 client within the process instead of constructing one every time.

```python
@lru_cache(maxsize=1)
def get_s3_client():
    ...
```

Presigned URLs are also held in a process-local cache keyed by object key and expiry. If an identical URL with sufficient remaining lifetime exists, it is reused rather than signed again.

This cache is neither Redis nor a CDN. It is a small optimization that lives inside each backend process. Notably, PHI file bytes are never stored in a separate application cache.

---

## 9. Adjusting browser image request priority

Even with a faster backend, the first paint can be late if the browser requests every image with equal weight.

Thumbnails now load differently depending on position.

Leading thumbnails:

```jsx
loading="eager"
fetchPriority="high"
decoding="async"
```

Trailing thumbnails:

```jsx
loading="lazy"
fetchPriority="auto"
decoding="async"
```

The first 4 thumbnails in each file row are requested immediately at high priority. The rest load once the user might reach them through horizontal scrolling.

### `loading="eager"`

Tells the browser to request it right now.

### `loading="lazy"`

Defers requesting images that are far from the current viewport.

### `fetchPriority="high"`

Hints that important thumbnail requests should win when competing with other resources.

### `decoding="async"`

Keeps image decoding from blocking UI rendering.

Instead of firing every thumbnail request at once, the images the user sees first are prioritized.

---

## 10. Preloading only the adjacent images in the detail view

Because a user in the detail view is likely to press the next or previous arrow, only the images immediately before and after the current slice are preloaded.

```text
current index - 1
current index + 1
```

This uses the browser's `Image` object.

```javascript
const image = new Image();
image.src = previewUrl;
```

While the current image is on screen, the adjacent previews land in the browser cache, so pressing next displays far faster.

The important part is that not every slice is preloaded.

```text
preloading all 100: wasted network
preloading 2 adjacent: preparing only what is likely to be used
```

This is bounded prefetch.

---

## 11. Preventing duplicate frontend requests and race conditions

Pressing next or previous quickly can put several requests in flight at once.

```text
request slice 1
→ request slice 2
→ request slice 3
```

Network response order is not guaranteed.

```text
slice 3 responds
→ slice 2 responds
→ slice 1 responds
```

Applying that state directly to the screen means the user sits on slice 3 while the late arriving slice 1 image appears.

To prevent that, each request carries an incrementing `requestId`.

```javascript
const requestId = ++mediaRequestId.current;
```

On arrival, the response checks whether it is still the newest request.

```javascript
if (requestId !== mediaRequestId.current) return;
```

So stale responses cannot change screen state.

Two in-memory caches are also used.

### The completed media cache

```javascript
mediaCache.current = new Map();
```

Slice URLs already fetched are reused rather than re-requested from the API.

### The in-flight request cache

```javascript
mediaRequests.current = new Map();
```

When a request for the same slice is already in flight, the existing Promise is shared instead of creating a duplicate.

So even when the current image load and the adjacent preload ask for the same slice simultaneously, exactly one API request occurs.

---

## 12. Presigned URL expiry and failure fallback

A presigned URL can expire after 15 minutes. A URL sitting in the cache may already be expired by the time it is used, so recovery logic runs when an image fails to load.

The recovery order:

```text
1. try loading the preview URL
2. on preview failure, try the original URL
3. if the URL itself expired, issue a fresh URL from the media API
4. load once more with the new URL
5. if it still fails, show an error
```

To prevent infinite retries, a fresh URL is issued at most once per slice.

That means these situations recover correctly.

- The screen was left open long enough for the URL to expire
- Only the preview object failed temporarily
- A stale URL lingered in the browser cache
- A legacy row without a medium sized preview

---

## 13. How existing slicings were kept from breaking

One of the most important requirements of this change was that existing slicings had to keep displaying correctly.

The migration did not delete existing objects immediately or overwrite database keys irrecoverably.

The backfill process:

```text
1. download the existing S3 original object
2. build a UUID based v2 path
3. upload the new original
4. generate and upload the 320px thumbnail
5. generate and upload the 1600px preview
6. verify the new object size with an S3 HEAD request
7. begin a database transaction
8. confirm the source row did not change during the migration
9. apply the new keys to the database
10. preserve the existing keys in legacy fields
```

These rollback pointers were left in the database.

```text
legacy_s3_image_key
legacy_thumbnail_s3_key
```

Existing objects were not deleted either. This is a non-destructive migration where the old keys remain available if something goes wrong.

Before updating a database row, `head_object` verifies that the new file actually exists and is larger than zero bytes. To prevent concurrent modification it also uses:

- `transaction.atomic()`
- `select_for_update()`
- A recheck that the existing key did not change mid-migration

The final dry-run result:

```text
Would migrate 0 slicing rows
```

That means every original slicing the UI uses now has v2 storage and a preview.

LLM objects deleted in the past were excluded from the default backfill scope. That keeps a `NoSuchKey` on a historical LLM key from blocking the entire original migration.

### Legacy fallback

To keep the screen intact before the backfill completes and for exceptional legacy rows, paths are kept per storage version.

```text
storage_version >= 2
→ a direct presigned thumbnail URL from the UUID key

storage_version < 2
→ the existing authenticated thumbnail redirect endpoint
```

Legacy rows with no preview key fall back to the original key.

---

## 14. Why thumbnails and detail images display differently

Thumbnails and the detail view serve different purposes, so their CSS differs too.

### Thumbnails: `object-cover`

```css
object-fit: cover;
```

Fills the small square card with no empty space. Depending on aspect ratio some edges get cropped, but since a thumbnail exists to identify content quickly in a list, that is intended behavior.

### The clicked detail image: `object-contain`

```css
object-fit: contain;
```

Scales the image down so the whole thing fits inside the available area without enlarging or cropping it.

The detail container was also changed to have explicit dimensions.

```text
width: 100%
height: 100%
min-height: 0
overflow: hidden
```

The image is placed inside it like this.

```text
position: absolute
inset: 0
width: 100%
height: 100%
object-fit: contain
```

Previously the image sat inside an auto sized container that had only `max-width` and `max-height`. With the parent's real height ambiguous, image size calculation could go wrong, and the full image could appear cropped as a result.

Now that both dimensions of the detail region are explicit, the browser scales accurately against both axes.

---

## 15. Comparing the final request flows

### The old list load

```text
list API
→ query PDFs and slicings
→ generate unnecessary original and preview URLs too
→ call the API proxy per thumbnail
→ authenticate and query the database per thumbnail
→ 302 redirect
→ download the image from Spaces
→ possibly decode a large image
```

### The current list load

```text
list API
→ optimized ORM query
→ return slicing metadata plus thumbnail URLs only
→ request the leading thumbnails first
→ download 320px thumbnails directly from Spaces
→ lazy load the trailing thumbnails
```

### The old detail view

```text
click a thumbnail
→ re-query up to 100 slices
→ generate URLs for every slice
→ search for the clicked slice
→ download the large original image
```

### The current detail view

```text
click a thumbnail
→ call the media API for that one UUID
→ receive the 1600px preview URL
→ download the preview directly from Spaces
→ preload only the adjacent slices
→ block duplicate requests and stale responses
```

---

## 16. Before and after

| Aspect | Before | After |
|---|---|---|
| List images | Originals or an inefficient thumbnail path | A dedicated 320px thumbnail |
| Detail image | Centered on the large original | 1600px preview first |
| Thumbnail request | APP → API → DB → 302 → Spaces | APP → Spaces |
| API lookup on click | Bulk query of up to 100 slices | A single lookup for the selected UUID |
| List URLs | Mass generation of thumbnail, preview, and original | Only the thumbnail URL |
| Database queries | Deferred field N+1 possible | Full prefetch of serializer fields |
| Browser load | Many images competing | Leading eager and high, trailing lazy |
| Next image | Requested after the click | One preloaded on each side |
| Duplicate requests | The same slice could be requested twice | The in-flight Promise is shared |
| Fast navigation | A stale response could overwrite the screen | Request IDs block stale responses |
| URL expiry | The image could fail | A single URL refresh followed by a retry |
| S3 keys | Could contain sensitive filenames | Opaque keys based on random UUIDs |
| Existing data | At risk of modification | Legacy keys preserved, non-destructive backfill |
| List thumbnail display | Filled the square | `object-cover` retained |
| Detail preview display | Could crop depending on parent size | `object-contain` inside a fixed area |

---

## 17. What made it fastest

The items that affected perceived performance:

### 1. Generating small dedicated thumbnails and previews

Receiving only the file that matches the display size cut network transfer and image decoding cost sharply.

### 2. Removing the thumbnail API proxy

Backend authentication, database lookups, and redirects no longer repeat per image; files come straight from Spaces.

### 3. Removing the bulk re-query of 100 items on click

The structure that fetched 100 records to view one became a single lookup.

### 4. Removing mass generation of original and preview URLs in the list

Only the thumbnail URL the list needs is built, reducing API throughput and JSON size.

### 5. Removing backend N+1 queries

The structure where database queries grew in proportion to slice count is gone.

### 6. Adjusting browser request priority

Leading thumbnails display first and offscreen images are requested later.

### 7. Frontend caching and adjacent preload

Images fetched once are reused, and only the two most likely to be viewed next are prepared in advance.

This improvement came from no single technique but from reducing three things simultaneously.

```text
smaller transferred data
×
fewer unnecessary requests
×
fewer steps per request
```

Because all three shrank together, the result is not marginally faster; it is decisively faster.

---

## 18. Technologies and patterns used

### Backend

- Django
- Django REST Framework
- Django ORM `select_related`
- Django ORM `Prefetch`
- `Exists`, `Subquery`, `Count`
- Pillow/PIL image resizing
- The S3 compatible API of Object Storage
- Private object ACLs
- Short lived presigned URLs
- UUID based opaque object keys
- A Django management command backfill
- Database transactions and `select_for_update`
- Storage versioning
- A process-local presigned URL cache
- S3 client reuse

### Frontend

- React
- A `useRef` based media cache
- In-flight Promise deduplication
- Request ID based race condition prevention
- On-demand media hydration
- Adjacent image preloading
- `loading="eager"` and `loading="lazy"`
- `fetchPriority`
- Asynchronous image decoding
- Progressive placeholders and shimmer skeletons
- Separate roles for `object-cover` and `object-contain`
- Preview to original to URL refresh fallback

---

## 19. Limits of the current structure and future measurement points

This change did not introduce a private CDN, so the following latency still exists.

- Physical distance between the user and the Object Storage region
- The cost of the initial DNS and TLS connection
- The response time of Spaces itself
- The user's network speed

But most of the application level bottlenecks removable without a CDN on the current infrastructure are gone.

If further optimization becomes necessary, measuring these in real production beats changing things on a guess.

- TTFB of the list API
- The JSON size of the list API response
- Django query count per page
- The DNS, connection, TTFB, and download segments of a thumbnail request
- Average and p95 file size of the 320px thumbnails
- Average and p95 file size of the 1600px previews
- Thumbnail LCP, or the time to display the first 4 images
- Time from a detail click to the preview `load` event
- p50 and p95 latency of the media URL endpoint

Those values are the basis for tuning image size, JPEG quality, the eager count, and the maximum preview size.

---

## Conclusion

The core of this problem was never "S3 is slow".

Too much work was happening before ever reaching S3, and images the user had not even looked at yet were being prepared in advance.

The direction of the improvement fits in one sentence.

> Deliver only images at the size the current screen needs, only as many as it needs, over the shortest path.

The list delivers only small thumbnails directly, and clicking fetches only the medium sized preview for that one slice. The original is used only when downloading.

Combining that with N+1 removal, browser priority settings, request caching, adjacent preloading, expired URL fallback, and a non-destructive backfill is what produced the current perceived speed and stability.
