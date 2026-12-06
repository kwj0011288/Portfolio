const optics = { bendDepth: 0.65, dispersion: 0, reflection: 0.45, caustic: 0.25, shadow: 0.55 };

export const buttonOptics = {
  ...optics,
  tintColor: '#fff',
  clearBlurEdge: 1.6,
  reflection: 0.62,
  inner: 0.74,
  rim: 1.12,
  rimWidth: 0.86,
  mirror: 0.55,
};
export const buttonTint = 0.64;
export const primaryButtonOptics = { ...optics, tintColor: '#006bdc' };
export const primaryButtonTint = 0.8;
