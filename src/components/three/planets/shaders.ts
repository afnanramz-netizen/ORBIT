/**
 * ORBIT planet shaders — linear-light pipeline, one Sun.
 * Textures are sampled as linear (sRGB-flagged) and the result is re-encoded with
 * <colorspace_fragment>, so terminators and falloff behave like real light.
 */

export const planetVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vP;
  varying vec3 vC;
  varying float vR;
  void main() {
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vP = wp.xyz;
    vC = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vR = length(modelMatrix[0].xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const planetFragment = /* glsl */ `
  uniform sampler2D uMap;
  #ifdef HAS_NIGHT
    uniform sampler2D uNight;
  #endif
  #ifdef HAS_CLOUDS
    uniform sampler2D uClouds;
  #endif
  #ifdef HAS_SPEC
    uniform sampler2D uSpec;
  #endif
  #ifdef HAS_RING
    uniform sampler2D uRingTex;
    uniform vec3 uRingN;
    uniform float uRingIn;
    uniform float uRingOut;
  #endif
  uniform vec3 uSun;
  uniform float uSunPower;
  uniform float uWrap;
  uniform vec3 uAtmo;
  uniform float uAtmoAmt;
  uniform float uAtmoPow;
  uniform float uCloudShift;
  uniform float uNightAmt;
  uniform float uSpecAmt;
  uniform float uExposure;
  uniform float uLimbDark;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vP;
  varying vec3 vC;
  varying float vR;

  void main() {
    vec3 N = normalize(vN);
    vec3 L = normalize(uSun);
    vec3 V = normalize(cameraPosition - vP);
    float ndl = dot(N, L);
    float ndv = clamp(dot(N, V), 0.0, 1.0);

    vec3 albedo = texture2D(uMap, vUv).rgb;

    // Soft, wrapped terminator.
    float lit = pow(clamp((ndl + uWrap) / (1.0 + uWrap), 0.0, 1.0), 1.15);

    // Saturn-style ring shadow cast onto the globe.
    float ringShadow = 1.0;
    #ifdef HAS_RING
      float denom = dot(uRingN, L);
      if (abs(denom) > 1e-4) {
        float t = -dot(uRingN, vP - vC) / denom;
        if (t > 0.0) {
          vec3 X = vP + L * t;
          float rr = length(X - vC) / vR;
          if (rr > uRingIn && rr < uRingOut) {
            float a = texture2D(uRingTex, vec2((rr - uRingIn) / (uRingOut - uRingIn), 0.5)).a;
            ringShadow = 1.0 - 0.88 * a;
          }
        }
      }
    #endif

    float cloud = 0.0;
    #ifdef HAS_CLOUDS
      vec2 cuv = vec2(vUv.x + uCloudShift, vUv.y);
      cloud = texture2D(uClouds, cuv).r;
      float cs = texture2D(uClouds, cuv + vec2(L.x * 0.005, L.y * 0.010)).r; // cheap parallax cloud shadow
      albedo *= 1.0 - 0.5 * cs;
    #endif

    vec3 sunCol = vec3(1.0, 0.965, 0.90) * uSunPower;
    vec3 col = albedo * sunCol * lit * ringShadow;

    #ifdef HAS_CLOUDS
      vec3 cloudCol = vec3(0.97, 0.985, 1.0) * sunCol * pow(clamp((ndl + 0.10) / 1.10, 0.0, 1.0), 1.1) * ringShadow;
      col = mix(col, cloudCol, cloud * 0.96);
    #endif

    #ifdef HAS_SPEC
      float sm = texture2D(uSpec, vUv).r;
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), 420.0) * sm * (1.0 - cloud) * smoothstep(0.0, 0.2, ndl);
      col += sunCol * spec * uSpecAmt;
      col += vec3(0.035, 0.09, 0.2) * sm * pow(1.0 - ndv, 4.0) * smoothstep(-0.1, 0.4, ndl) * (1.0 - cloud);
    #endif

    // Limb darkening (gas giants): the edge of a thick atmosphere reads darker.
    col *= mix(1.0, pow(ndv, 0.35), uLimbDark);

    // Rayleigh limb scatter + restrained amber twilight band.
    float fres = pow(1.0 - ndv, uAtmoPow);
    float sunSide = smoothstep(-0.30, 0.55, ndl);
    col += uAtmo * fres * uAtmoAmt * (0.10 + 0.90 * sunSide);
    float tw = exp(-pow(ndl * 5.5, 2.0));
    col += vec3(1.0, 0.50, 0.20) * tw * (0.02 + 0.22 * fres) * uAtmoAmt;

    #ifdef HAS_NIGHT
      vec3 nl = texture2D(uNight, vUv).rgb;
      float nightMask = 1.0 - smoothstep(-0.06, 0.14, ndl);
      col += nl * vec3(1.0, 0.76, 0.46) * uNightAmt * nightMask * (1.0 - cloud * 0.85);
    #endif

    col += vec3(0.0012, 0.0028, 0.007); // faint earthshine on the night side
    col *= uExposure;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export const ringVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vP;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vP = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const ringFragment = /* glsl */ `
  uniform sampler2D uRingTex;
  uniform vec3 uSun;
  uniform vec3 uCenter;
  uniform float uRadius;
  uniform vec3 uRingN;
  uniform float uExposure;
  varying vec2 vUv;
  varying vec3 vP;
  void main() {
    vec4 t = texture2D(uRingTex, vec2(vUv.x, 0.5));
    vec3 L = normalize(uSun);
    // Shadow of the planet falling on the rings.
    vec3 oc = vP - uCenter;
    float b = dot(oc, L);
    float c = dot(oc, oc) - uRadius * uRadius;
    float disc = b * b - c;
    float shadow = 1.0;
    if (disc > 0.0) {
      float s = -b - sqrt(disc);
      if (s > 0.0) shadow = mix(1.0, 0.07, smoothstep(0.0, 0.05 * uRadius * uRadius, disc));
    }
    float facing = abs(dot(uRingN, L));
    float light = 0.30 + 0.70 * pow(facing, 0.6);
    vec3 col = t.rgb * light * shadow * 1.35 * uExposure;
    gl_FragColor = vec4(col, t.a * 0.96);
    #include <colorspace_fragment>
  }
`;
