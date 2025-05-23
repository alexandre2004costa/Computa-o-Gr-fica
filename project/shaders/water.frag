precision mediump float;

varying float vHeight;

uniform vec3 waterColor;
uniform vec3 waterHighlight;

uniform float offset;
uniform float contrast;
uniform float brightness;

vec3 calcColor() {
  float mask = (pow(vHeight, 2.) - offset) * contrast;
  vec3 diffuseColor = mix(waterColor, waterHighlight, mask);
  diffuseColor *= brightness;
  return diffuseColor;
}

void main() {
  gl_FragColor = vec4(calcColor() * 1.5, 1.0); // aumenta o brilho
}