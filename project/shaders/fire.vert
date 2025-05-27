attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;
varying float vTimeFactor;

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

void main() {
    vec3 position = aVertexPosition;

    float waveSpeed = 3.0;
    float waveLength = 6.0;
    float waveAmplitude = 0.3;

    float xWave = sin(position.y * waveLength + timeFactor * waveSpeed);
    float xOffset = waveAmplitude * xWave * (0.2 + position.y);

    float zWave = cos(position.y * waveLength * 0.8 + timeFactor * waveSpeed * 0.8);
    float zOffset = 0.2 * zWave * (1.0 - position.y * 0.4);

    float yWave = sin(timeFactor * 1.5 + position.x * 3.0) * 0.05;
    float yOffset = yWave * position.y;

    float turbulence = random(vec2(floor(position.y * 8.0), floor(position.x * 4.0)) + timeFactor) * 0.05;

    position.x += xOffset + turbulence;
    position.z += zOffset;
    position.y += yOffset + turbulence * (1.0 - position.y);

    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);

    vTextureCoord = aTextureCoord;
    vTimeFactor = timeFactor;
}
