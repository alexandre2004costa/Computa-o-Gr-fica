precision highp float;

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float timeFactor;
uniform float waveSpeed;
uniform float waveIntensity;
uniform float phaseOffset;

varying vec2 vTextureCoord;
varying float vHeight;
varying float vFireIntensity;
varying float vWaveDisplacement;

void main() {
    vHeight = (aVertexPosition.y + 1.0) * 0.5;
    vec3 position = aVertexPosition;

    float waveAmount = vHeight * waveIntensity;

    float xWave = sin(timeFactor * waveSpeed + phaseOffset) * waveAmount;
    float zWave = cos(timeFactor * waveSpeed * 1.3 + phaseOffset) * waveAmount;

    xWave += sin(timeFactor * waveSpeed * 2.0 + phaseOffset * 2.0) * waveAmount * 0.5;
    zWave += cos(timeFactor * waveSpeed * 2.7 + phaseOffset * 1.5) * waveAmount * 0.5;

    if (vHeight > 0.1) {
        position.x += xWave;
        position.z += zWave;

        position.y += sin(timeFactor * waveSpeed * 0.8) * 0.05 * vHeight;
    }

    float waveDisplacement = length(vec2(xWave, zWave));
    vWaveDisplacement = waveDisplacement;

    vFireIntensity = 0.5 + 0.5 * sin(timeFactor * waveSpeed * 0.7 + vHeight * 10.0);

    vTextureCoord = aTextureCoord;

    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
}
