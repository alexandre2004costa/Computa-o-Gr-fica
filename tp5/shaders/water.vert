attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;
uniform sampler2D uSampler2;

void main() {
    vec3 offset = vec3(0.0, 0.0, 0.0);
    vTextureCoord = aTextureCoord;
    vec2 waveDirection = vec2(1.0, 1.0);
    vec2 scrollingCoord = vTextureCoord + waveDirection * timeFactor * 0.02;
    vec4 filter = texture2D(uSampler2, scrollingCoord);
    float filterIntensity = filter.b;
    float smoothWave = 1.0 / (1.0 + exp(-10.0 * (filterIntensity - 0.3)));
    offset = aVertexNormal * 0.025 * smoothWave;
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition + offset, 1.0);
}
