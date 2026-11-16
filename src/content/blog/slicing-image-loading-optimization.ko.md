**Date:** 2026-07-20
**Status:** Implemented and deployed

---

## 요약

Slicing 페이지가 느렸던 원인은 단순히 이미지 파일이 커서가 아니었다. 다음 문제가 한꺼번에 겹쳐 있었다.

- 썸네일 한 장을 표시할 때마다 API 서버를 한 번 더 경유했다.
- 목록에서 당장 필요하지 않은 원본 및 preview URL까지 대량 생성했다.
- 이미지를 클릭하면 선택한 한 장이 아니라 slice 최대 100개를 다시 조회했다.
- 원본 크기의 이미지를 preview 용도로 사용했다.
- Backend ORM에 deferred-field N+1 query가 발생할 수 있었다.
- 브라우저가 화면 밖 이미지와 화면 안 이미지를 효율적으로 구분하지 못했다.
- 상세 화면 이미지 컨테이너의 크기가 불명확해 이미지가 잘려 보일 수 있었다.

이 문제를 다음 원칙으로 해결했다.

> 지금 화면에 필요한 크기의 이미지만, 필요한 개수만, 가장 짧은 경로로 전달한다.

최종적으로 목록에서는 작은 thumbnail만 직접 전달하고, 사용자가 클릭하면 해당 slice 한 건의 중간 크기 preview만 가져온다. 원본은 다운로드 또는 fallback이 필요한 경우에만 사용한다.

---

## 1. 기존 구조는 어떻게 동작했나

기존 썸네일 로딩 흐름은 대략 다음과 같았다.

```text
APP
  → DentalMon API의 thumbnail endpoint 요청
  → 사용자 권한 확인
  → DB에서 slicing 조회
  → S3 presigned URL 생성
  → HTTP 302 Redirect 응답
  → APP이 Redirect를 따라 Object Storage 요청
  → 실제 이미지 다운로드
```

즉, 썸네일 하나를 받기 위해 이미지 스토리지로 바로 가지 않고 Backend를 한 번 더 거쳤다.

썸네일이 100개라면 이 흐름도 최대 100번 반복된다.

```text
100 thumbnails 기준
- API 요청 100번
- 인증 처리 100번
- DB 조회 100번
- Redirect 100번
- Spaces 이미지 요청 100번
```

브라우저는 동시에 무제한으로 요청하지 않는다. 동일 origin에 대한 요청 수를 제한하고 대기열을 만들기 때문에, 앞쪽 이미지 몇 장은 보여도 뒤쪽 썸네일은 계속 skeleton 상태로 남아 있게 된다.

네트워크 latency가 조금만 있어도 다음 비용이 이미지마다 반복된다.

- APP → API latency
- API 인증 및 DB latency
- API → APP redirect latency
- APP → Spaces latency
- Spaces 이미지 전송 시간

개별 요청은 아주 느리지 않더라도 썸네일이 많아지면 전체 화면이 굉장히 느려지는 구조였다.

---

## 2. 원본 이미지를 preview로 사용하던 문제

Slicing 원본은 해상도가 클 수 있다. 그런데 목록에서는 약 `128 × 128px` 크기로 표시하고, 상세 preview도 모니터 크기 정도로만 보여준다.

예를 들어 원본 이미지가 다음과 같다고 가정할 수 있다.

```text
원본 이미지: 4,000 × 6,000px
실제 thumbnail 표시 영역: 128 × 128px
```

이 경우 브라우저는 128px 영역에 보여주기 위해 수천 픽셀짜리 이미지를 다운로드하고 디코딩해야 한다.

여기에는 세 가지 비용이 발생한다.

1. 네트워크로 전송해야 하는 데이터가 크다.
2. 브라우저가 큰 이미지를 디코딩해야 한다.
3. 디코딩한 이미지를 다시 128px 크기로 축소해서 렌더링해야 한다.

네트워크뿐 아니라 브라우저의 메모리와 CPU까지 같이 소비하는 구조였다.

---

## 3. 이미지를 세 가지 용도로 분리

이미지를 저장할 때 세 가지 버전을 생성하도록 변경했다.

| 종류 | 최대 크기 | 사용 목적 |
|---|---:|---|
| Thumbnail | 320 × 320 | Slicing 목록 |
| Preview | 1600 × 1600 | 클릭 후 상세 화면 |
| Original | 원본 유지 | 다운로드 및 fallback |

Backend에서는 Python의 Pillow를 사용한다.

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

적용된 설정은 다음과 같다.

```text
Thumbnail
- 최대 320 × 320
- JPEG quality 82
- optimize=True
- progressive=True

Preview
- 최대 1600 × 1600
- JPEG quality 88
- optimize=True
- progressive=True
```

`ImageOps.exif_transpose`는 휴대폰이나 스캐너에서 생성된 이미지의 EXIF orientation을 실제 픽셀 방향에 반영한다. 이를 처리하지 않으면 thumbnail이나 preview가 돌아간 상태로 생성될 수 있다.

`LANCZOS`는 이미지 축소 품질이 좋은 resampling 방식이다.

결과적으로 다음과 같이 역할이 분리됐다.

- 목록에서는 작은 thumbnail만 다운로드한다.
- 클릭하면 중간 크기 preview를 다운로드한다.
- 실제 원본은 사용자가 다운로드하거나 preview fallback이 필요할 때만 사용한다.

이 변경이 전송량과 브라우저 이미지 디코딩 비용을 크게 줄였다.

---

## 4. API proxy를 제거하고 Spaces로 직접 연결

새로운 slicing 파일은 다음과 같은 경로에 저장된다.

```text
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/original.png
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/thumbnail.jpg
media/{user_id}/{pdf_uuid}/slices-v2/{random_uuid}/preview.jpg
```

핵심은 `random_uuid`다.

기존 S3 key에는 원본 파일명이나 환자 관련 이름이 포함될 가능성이 있었다. 이런 key를 presigned URL로 직접 반환하면 URL에서 민감한 이름이 노출될 수 있다.

그래서 storage version 2에서는 다음 정보를 S3 key에 사용하지 않는다.

- 환자 이름
- 원본 파일명
- slice 이름
- 보험사명

대신 random UUID 기반의 불투명한 경로를 사용한다. Key 자체에서 민감한 정보를 제거했기 때문에 Backend가 private S3 object의 짧은 presigned URL을 안전하게 반환할 수 있게 됐다.

현재 slicing media URL 유효기간은 15분이다.

```python
SLICING_URL_TTL_SECONDS = 900
```

S3 object 자체는 계속 private이다. URL을 발급받은 사용자가 제한된 시간 동안만 object에 접근할 수 있다. Private CDN은 이번 범위에서 사용하지 않았다.

### 변경된 thumbnail 흐름

```text
APP
  → 목록 API 호출
  ← thumbnail presigned URL 수신

APP
  → Object Storage에서 thumbnail 직접 다운로드
```

이제 이미지 하나마다 API의 thumbnail endpoint를 다시 호출하지 않는다. 기존의 다음 과정이 개별 thumbnail 요청에서 제거됐다.

```text
API 인증
→ DB 재조회
→ presigned URL 생성
→ HTTP 302 redirect
```

목록 API에서 URL을 한 번 받은 후 이미지 파일은 Spaces에서 직접 받는다.

```text
기존:
APP → API → DB → 302 Redirect → Spaces

현재:
APP → Spaces
```

정확히 말하면 목록 데이터와 접근 가능한 signed URL은 API에서 한 번 받아야 하지만, 개별 thumbnail 파일의 bytes는 API 서버를 통과하지 않는다.

---

## 5. 목록에서 원본·preview URL을 전부 만들던 문제

Backend 최적화를 적용한 이후에도 Frontend 목록 요청에 다음 옵션이 남아 있었다.

```text
include_urls=1
```

이 옵션이 있으면 slice마다 Backend가 다음 세 URL을 생성했다.

```text
thumbnail_url
preview_url
image_url
```

하지만 Slicing 목록에서 실제로 필요한 것은 `thumbnail_url` 하나뿐이다.

현재 한 페이지가 최근 PDF 5개를 표시하고, PDF 하나당 최대 100개의 slice를 포함할 수 있으므로 최악의 경우 다음과 같다.

```text
PDF 5개 × slice 100개 = slice 500개
```

기존에는 이 500개에 대해 최대 다음 URL이 만들어질 수 있었다.

```text
500 × 3 URL = 1,500개의 presigned URL
```

Presigned URL 생성은 S3로 네트워크 요청을 보내는 작업은 아니다. Backend가 로컬에서 URL에 서명하는 작업이다. 하지만 다음 비용은 계속 발생한다.

- URL 서명 계산
- 긴 presigned URL 문자열 생성
- serializer 처리량 증가
- JSON 응답 크기 증가
- 브라우저의 JSON parsing 비용 증가
- 사용하지 않을 URL까지 메모리에 저장

그래서 목록 요청에서는 `include_urls=1`을 제거했다.

이제 목록에서는 다음 정보만 받는다.

```text
slice metadata
thumbnail_url
```

그리고 사용자가 실제 slice를 클릭했을 때만 해당 slice 하나의 URL을 요청한다.

이 방식은 lazy hydration 또는 on-demand hydration 패턴이다. 목록 객체에는 최소 정보만 넣어 두고, 상세 데이터가 필요한 시점에 해당 객체만 채운다.

---

## 6. 클릭할 때 100개를 다시 가져오던 문제

기존 상세 화면은 사용자가 slice 하나를 클릭했는데도 다음처럼 동작했다.

```text
현재 PDF의 slice를 최대 100개 다시 조회
→ 응답에서 클릭한 slice ID 검색
→ 해당 slice URL 사용
```

필요한 것은 이미지 한 장인데 최대 100개의 slicing 데이터를 다시 받아온 것이다.

기존 Frontend 로직은 개념적으로 다음과 같았다.

```javascript
fetchSlicedImages(0, 1, 100, parentFile.id, {
    includeUrls: true,
});
```

이 요청에서는 최대 100개 slice에 대한 DB serialization과 presigned URL 생성이 발생할 수 있었다.

그래서 한 slice만 조회하는 endpoint를 추가했다.

```text
GET /pdfs/slicing/{slicing_uuid}/media/
```

이 endpoint는 slicing UUID 하나를 받아 다음 정보만 반환한다.

```json
{
  "uuid": "...",
  "thumbnail_url": "...",
  "preview_url": "...",
  "image_url": "..."
}
```

새로운 클릭 흐름은 다음과 같다.

```text
사용자가 thumbnail 클릭
→ 클릭한 slice UUID 한 개로 media API 요청
→ DB row 한 개 조회
→ preview URL 반환
→ APP이 Spaces에서 1600px preview 다운로드
```

즉, 한 장을 보기 위해 최대 100개를 재조회하던 구조가 한 건 조회로 변경됐다. 이 부분이 클릭 후 `Loading preview...` 시간이 크게 줄어든 핵심 이유다.

---

## 7. Backend N+1 query 제거

목록 API 자체에도 Django ORM의 N+1 문제가 있었다.

`PDF` 목록을 먼저 조회한 후 각 PDF의 slicing 또는 insurance company 정보를 serializer가 읽으면서 추가 query가 발생할 수 있었다.

특히 `Prefetch`에서 `.only()`를 사용하면서 serializer가 필요로 하는 필드를 모두 포함하지 않으면 문제가 생긴다. 예를 들어 queryset에서 `uuid`를 가져오지 않았는데 serializer가 `uuid`를 읽으면 Django는 해당 deferred field를 가져오기 위해 slice마다 추가 query를 실행할 수 있다.

```text
PDF 목록 query 1번
Slicing prefetch query 1번
누락된 필드를 읽기 위한 query N번
```

이것이 deferred-field N+1이다.

수정 후에는 prefetch queryset에 serializer가 사용하는 필드를 명시적으로 전부 포함했다.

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

관계 데이터와 count는 다음 ORM 기능을 사용했다.

- `select_related("insurance_company")`
- `Prefetch(...)`
- `Exists(...)`
- `Subquery(...)`
- `Count(...)`
- 큰 JSON 필드에 `defer(...)`

따라서 목록의 slice 수가 늘어도 slice마다 DB query가 추가되는 구조를 제거했다.

```text
기존:
데이터가 늘어날수록 DB query 수도 같이 증가할 수 있음

현재:
PDF 조회 + 필요한 slicing prefetch 중심의 제한된 query 구조
```

N+1 제거는 로컬 환경에서는 차이가 작아 보일 수 있지만, 실제 서버처럼 DB latency가 존재하는 환경에서는 차이가 크게 나타난다.

---

## 8. S3 client와 presigned URL 재사용

Backend에서 S3 client를 매번 새로 만들지 않도록 process 안에서 재사용한다.

```python
@lru_cache(maxsize=1)
def get_s3_client():
    ...
```

Presigned URL도 key와 만료 시간을 기준으로 process-local cache에 보관한다. 유효시간이 충분히 남은 동일 URL이 있으면 다시 서명하지 않고 재사용한다.

이 cache는 Redis나 CDN이 아니다. 각 Backend process 안에서만 동작하는 작은 최적화다. 따라서 PHI 파일 bytes를 별도의 application cache에 저장하지 않는다.

---

## 9. 브라우저 이미지 요청 우선순위 조정

Backend가 빨라져도 브라우저가 모든 이미지를 동일하게 요청하면 화면 첫 표시가 늦을 수 있다.

현재 thumbnail은 위치에 따라 로딩 방식을 다르게 사용한다.

앞쪽 thumbnail:

```jsx
loading="eager"
fetchPriority="high"
decoding="async"
```

뒤쪽 thumbnail:

```jsx
loading="lazy"
fetchPriority="auto"
decoding="async"
```

각 file row의 앞쪽 4개 thumbnail은 즉시 요청하고 높은 우선순위를 준다. 나머지는 사용자가 가로 스크롤로 접근할 가능성이 생겼을 때 로드한다.

### `loading="eager"`

브라우저에게 지금 바로 요청하라고 알려준다.

### `loading="lazy"`

현재 화면에서 멀리 있는 이미지는 나중에 요청하도록 한다.

### `fetchPriority="high"`

중요한 thumbnail 요청이 다른 리소스와 경쟁할 때 우선 처리되도록 힌트를 준다.

### `decoding="async"`

이미지 디코딩 때문에 UI 렌더링이 막히지 않도록 한다.

모든 thumbnail을 무작정 동시에 요청하는 대신 사용자가 먼저 보는 이미지를 우선 처리하도록 변경했다.

---

## 10. 상세 화면에서는 앞뒤 이미지만 미리 로드

사용자가 상세 화면에서 다음 또는 이전 화살표를 누를 가능성이 높기 때문에 현재 slice의 바로 앞뒤 이미지만 미리 로드한다.

```text
현재 index - 1
현재 index + 1
```

브라우저의 `Image` 객체를 이용한다.

```javascript
const image = new Image();
image.src = previewUrl;
```

현재 이미지를 보는 동안 앞뒤 preview가 브라우저 캐시에 들어가므로 다음 버튼을 눌렀을 때 훨씬 빨리 표시된다.

여기서 중요한 점은 모든 slice를 preload하지 않는다는 것이다.

```text
100개 전체 preload: 네트워크 낭비
앞뒤 2개 preload: 실제 사용 가능성이 높은 데이터만 준비
```

이것은 bounded prefetch 방식이다.

---

## 11. Frontend 요청 중복과 race condition 방지

빠르게 다음/이전 버튼을 누르면 여러 요청이 동시에 실행될 수 있다.

```text
Slice 1 요청
→ Slice 2 요청
→ Slice 3 요청
```

네트워크 응답 순서는 보장되지 않는다.

```text
Slice 3 응답
→ Slice 2 응답
→ Slice 1 응답
```

이 상태를 그대로 화면에 적용하면 사용자는 Slice 3 화면에 있는데 늦게 도착한 Slice 1 이미지가 표시될 수 있다.

이를 방지하기 위해 요청마다 증가하는 `requestId`를 사용했다.

```javascript
const requestId = ++mediaRequestId.current;
```

응답이 도착하면 현재 최신 요청인지 확인한다.

```javascript
if (requestId !== mediaRequestId.current) return;
```

따라서 오래된 응답은 화면 상태를 변경하지 못한다.

두 가지 in-memory cache도 사용한다.

### 완료된 media cache

```javascript
mediaCache.current = new Map();
```

이미 받아온 slice URL은 다시 API에 요청하지 않고 재사용한다.

### 진행 중인 요청 cache

```javascript
mediaRequests.current = new Map();
```

같은 slice에 대한 요청이 이미 진행 중이면 동일한 요청을 또 만들지 않고 기존 Promise를 공유한다.

현재 이미지 로딩과 adjacent preload가 동시에 같은 slice를 요청해도 API 요청은 한 번만 발생한다.

---

## 12. Presigned URL 만료 및 실패 fallback

Presigned URL은 15분 후 만료될 수 있다. Cache에 URL이 남아 있어도 사용 시점에는 만료됐을 가능성이 있으므로 이미지 로딩 실패 시 복구 로직을 적용했다.

복구 순서는 다음과 같다.

```text
1. preview URL 로딩 시도
2. preview 실패 시 original URL 시도
3. URL 자체가 만료됐으면 media API에서 URL 새로 발급
4. 새 URL로 한 번 더 로딩
5. 그래도 실패하면 error 표시
```

무한 재시도를 막기 위해 새 URL 발급은 slice당 한 번만 수행한다.

따라서 다음 상황에서도 정상 복구할 수 있다.

- 화면을 오래 열어 둬서 URL이 만료된 경우
- preview object만 일시적으로 실패한 경우
- 브라우저 cache에 오래된 URL이 남은 경우
- 중간 크기 preview가 없는 legacy row

---

## 13. 기존 slicing을 깨뜨리지 않은 방법

이번 변경에서 가장 중요한 요구사항 중 하나는 기존 slicing이 계속 정상적으로 보여야 한다는 것이었다.

기존 object를 바로 삭제하거나 DB key를 복구 불가능하게 덮어쓰는 방식으로 migration하지 않았다.

Backfill 과정은 다음과 같다.

```text
1. 기존 S3 original object 다운로드
2. UUID 기반 v2 경로 생성
3. 새 original 업로드
4. 320px thumbnail 생성 및 업로드
5. 1600px preview 생성 및 업로드
6. S3 HEAD 요청으로 새 object 크기 검증
7. DB transaction 시작
8. migration 중 원본 row가 변경되지 않았는지 확인
9. 새 key를 DB에 적용
10. 기존 key는 legacy 필드에 보존
```

DB에는 다음 rollback pointer를 남겼다.

```text
legacy_s3_image_key
legacy_thumbnail_s3_key
```

기존 object도 삭제하지 않았다. 문제가 생겨도 기존 key로 되돌릴 수 있는 non-destructive migration이다.

DB row를 업데이트하기 전에 `head_object`로 새 파일이 실제로 존재하고 크기가 0보다 큰지 검증한다. 동시 변경 방지를 위해 다음도 사용한다.

- `transaction.atomic()`
- `select_for_update()`
- 기존 key가 migration 도중 변경됐는지 재확인

마지막 dry-run 결과는 다음과 같았다.

```text
Would migrate 0 slicing rows
```

이는 UI에서 사용하는 migration 대상 original slicing이 모두 v2 storage와 preview를 갖춘 상태라는 뜻이다.

과거에 삭제된 LLM object는 기본 backfill 대상에서 제외했다. Historical LLM key의 `NoSuchKey` 때문에 original migration 전체가 방해받지 않도록 한 조치다.

### Legacy fallback

Backfill이 완료되기 전이나 예외적인 legacy row가 남아 있는 상황에서도 화면이 깨지지 않도록 storage version별 경로를 유지한다.

```text
storage_version >= 2
→ UUID key 기반 direct presigned thumbnail URL

storage_version < 2
→ 기존 authenticated thumbnail redirect endpoint
```

Preview key가 없는 legacy row는 original key로 fallback한다.

---

## 14. Thumbnail과 상세 이미지의 표시 방식 차이

Thumbnail과 상세 화면은 목적이 다르기 때문에 CSS도 다르게 적용했다.

### Thumbnail: `object-cover`

```css
object-fit: cover;
```

작은 정사각형 카드 안을 빈 공간 없이 꽉 채운다. 이미지 비율에 따라 가장자리 일부는 잘릴 수 있지만 목록에서 빠르게 내용을 식별하기 위한 thumbnail이므로 의도된 동작이다.

### 클릭한 상세 이미지: `object-contain`

```css
object-fit: contain;
```

이미지를 확대하거나 잘라내지 않고 가용 영역 안에 전체 이미지가 들어오도록 축소한다.

상세 화면 컨테이너도 명확하게 다음 크기를 갖도록 변경했다.

```text
width: 100%
height: 100%
min-height: 0
overflow: hidden
```

이미지는 그 안에서 다음처럼 배치된다.

```text
position: absolute
inset: 0
width: 100%
height: 100%
object-fit: contain
```

기존에는 `max-width`와 `max-height`만 가진 자동 크기 컨테이너 안에 이미지가 들어가 있었다. 부모의 실제 높이가 명확하지 않은 상황에서 이미지 크기 계산이 꼬일 수 있었고, 그 결과 전체 이미지가 잘려 보일 수 있었다.

현재는 상세 영역의 가로와 세로 크기가 명확하기 때문에 브라우저가 두 축을 기준으로 정확하게 축소한다.

---

## 15. 최종 요청 흐름 비교

### 기존 목록 로딩

```text
목록 API
→ PDF와 slicing 조회
→ 불필요한 original/preview URL까지 생성
→ thumbnail마다 API proxy 호출
→ thumbnail마다 인증 및 DB 조회
→ 302 redirect
→ Spaces에서 이미지 다운로드
→ 큰 이미지 디코딩 가능성
```

### 현재 목록 로딩

```text
목록 API
→ 최적화된 ORM query
→ slicing metadata + thumbnail URL만 반환
→ 앞쪽 thumbnail 우선 요청
→ Spaces에서 320px thumbnail 직접 다운로드
→ 뒤쪽 thumbnail은 lazy load
```

### 기존 상세 화면

```text
thumbnail 클릭
→ 최대 100개 slice 다시 조회
→ 모든 slice URL 생성
→ 클릭한 slice 검색
→ 큰 original 이미지 다운로드
```

### 현재 상세 화면

```text
thumbnail 클릭
→ 해당 UUID 한 건만 media API 호출
→ 1600px preview URL 반환
→ Spaces에서 preview 직접 다운로드
→ 앞뒤 slice만 preload
→ 동일 요청과 오래된 응답 차단
```

---

## 16. 변경 전후 비교표

| 구분 | 변경 전 | 변경 후 |
|---|---|---|
| 목록 이미지 | 원본 또는 비효율적인 thumbnail 경로 | 320px 전용 thumbnail |
| 상세 이미지 | 큰 original 중심 | 1600px preview 우선 |
| Thumbnail 요청 | APP → API → DB → 302 → Spaces | APP → Spaces |
| 클릭 시 API 조회 | 최대 100개 slice bulk 조회 | 선택한 UUID 한 건 조회 |
| 목록 URL | thumbnail, preview, original 대량 생성 | thumbnail URL만 생성 |
| DB query | Deferred field N+1 가능 | Serializer 필드 전체 prefetch |
| Browser load | 다수 이미지 경쟁 | 앞쪽 eager/high, 뒤쪽 lazy |
| 다음 이미지 | 클릭 후 요청 | 앞뒤 1장씩 preload |
| 중복 요청 | 같은 slice 요청 중복 가능 | 진행 중 Promise 공유 |
| 빠른 이동 | 오래된 응답이 화면을 덮을 수 있음 | Request ID로 stale response 차단 |
| URL 만료 | 이미지 실패 가능 | 한 건 URL refresh 후 retry |
| S3 key | 민감한 filename 포함 가능 | Random UUID 기반 opaque key |
| 기존 데이터 | 변경 위험 | Legacy key 보존, non-destructive backfill |
| 목록 thumbnail 표시 | 정사각형 안에 꽉 채움 | `object-cover` 유지 |
| 상세 preview 표시 | 부모 크기에 따라 잘림 가능 | 고정 영역의 `object-contain` |

---

## 17. 무엇 때문에 가장 빨라졌나

체감 성능에 영향을 준 항목을 정리하면 다음과 같다.

### 1. 작은 전용 thumbnail과 preview 생성

필요한 화면 크기에 맞는 파일만 받으므로 네트워크 전송량과 이미지 디코딩 비용이 크게 줄었다.

### 2. Thumbnail API proxy 제거

이미지마다 Backend 인증, DB 조회, redirect를 반복하지 않고 Spaces에서 직접 받는다.

### 3. 클릭 시 100개 bulk 재조회 제거

한 장을 보기 위해 100개를 가져오던 구조를 한 건 조회로 변경했다.

### 4. 목록에서 original 및 preview URL 대량 생성 제거

목록에 필요한 thumbnail URL만 만들어 API 처리량과 JSON 크기를 줄였다.

### 5. Backend N+1 query 제거

Slice 개수에 비례해서 DB query가 증가하던 구조를 제거했다.

### 6. 브라우저 요청 우선순위 조정

앞쪽 thumbnail을 먼저 보여주고 화면 밖 이미지는 나중에 요청한다.

### 7. Frontend cache와 adjacent preload

한 번 조회한 이미지는 재사용하고, 다음에 볼 가능성이 높은 두 장만 미리 준비한다.

이번 성능 향상은 한 가지 기술 때문이 아니라 다음 세 가지를 동시에 줄인 결과다.

```text
전송하는 데이터 크기 감소
×
불필요한 요청 수 감소
×
각 요청이 거치는 단계 감소
```

이 세 가지가 같이 줄었기 때문에 체감상 조금 빨라진 정도가 아니라 확실히 빨라졌다.

---

## 18. 이번에 사용한 기술과 패턴

### Backend

- Django
- Django REST Framework
- Django ORM `select_related`
- Django ORM `Prefetch`
- `Exists`, `Subquery`, `Count`
- Pillow/PIL 이미지 리사이징
- Object Storage의 S3-compatible API
- Private object ACL
- Short-lived presigned URL
- UUID 기반 opaque object key
- Django management command backfill
- DB transaction 및 `select_for_update`
- Storage versioning
- Process-local presigned URL cache
- S3 client 재사용

### Frontend

- React
- `useRef` 기반 media cache
- 진행 중 Promise deduplication
- Request ID 기반 race condition 방지
- On-demand media hydration
- Adjacent image preloading
- `loading="eager"` 및 `loading="lazy"`
- `fetchPriority`
- 비동기 image decoding
- Progressive placeholder와 shimmer skeleton
- `object-cover` 및 `object-contain` 역할 분리
- Preview → original → URL refresh fallback

---

## 19. 현재 구조의 한계와 향후 측정 포인트

이번 변경에서는 private CDN을 도입하지 않았다. 따라서 다음 latency는 여전히 존재한다.

- 사용자와 Object Storage region 사이의 물리적 거리
- 최초 DNS/TLS 연결 비용
- Spaces 자체의 응답 시간
- 사용자의 네트워크 속도

하지만 CDN 없이 현재 인프라에서 제거할 수 있는 application-level 병목은 대부분 제거했다.

향후 추가 최적화가 필요하면 추측으로 변경하기보다 다음 값을 실제 production에서 측정하는 것이 좋다.

- 목록 API의 TTFB
- 목록 API 응답 JSON 크기
- 페이지당 Django query count
- Thumbnail request의 DNS, connection, TTFB, download 구간
- 320px thumbnail의 평균 및 p95 파일 크기
- 1600px preview의 평균 및 p95 파일 크기
- Thumbnail LCP 또는 첫 4개 이미지 표시 완료 시간
- 상세 화면 클릭부터 preview `load` event까지 걸린 시간
- media URL endpoint의 p50 및 p95 latency

이 값을 기준으로 이미지 크기, JPEG quality, eager 개수, preview 최대 크기를 조정할 수 있다.

---

## 결론

이번 문제의 핵심은 "S3가 느리다"가 아니었다.

S3에 도달하기 전까지 너무 많은 작업을 하고 있었고, 사용자가 아직 보지도 않을 이미지까지 미리 준비하고 있었다.

성능 개선의 방향은 다음 한 문장으로 정리할 수 있다.

> 지금 화면에 필요한 크기의 이미지만, 필요한 개수만, 가장 짧은 경로로 전달한다.

목록에서는 작은 thumbnail만 직접 전달하고, 사용자가 클릭하면 해당 slice 한 건의 중간 크기 preview만 가져온다. 원본은 다운로드할 때만 사용한다.

여기에 DB N+1 제거, 브라우저 우선순위 설정, 요청 cache, 앞뒤 preload, 만료 URL fallback, non-destructive backfill을 결합하면서 현재의 체감 속도와 안정성이 만들어졌다.
