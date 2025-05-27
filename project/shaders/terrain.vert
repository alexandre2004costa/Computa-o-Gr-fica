attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

varying vec2 vTextureCoord;


uniform sampler2D waterSampler;
uniform sampler2D maskSampler;
uniform float timeFactor;

void main() {
    vTextureCoord = aTextureCoord;
    vec4 maskColor = texture2D(maskSampler, vTextureCoord);
    float mask = maskColor.r;
    
    float frequency = 10.0;
    float amplitude = 2.0;
    float speed = 0.8;

    float wave = sin((-aTextureCoord.x + timeFactor * speed) * frequency)
               * cos((aTextureCoord.y + timeFactor * speed) * frequency);

    vec3 wavePosition = aVertexPosition + vec3(0.0, 0.0, wave * amplitude);

    gl_Position = uPMatrix * uMVMatrix * vec4(wavePosition, 1.0);

    if (mask > 0.5) {
        gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
    } else {
        gl_Position = uPMatrix * uMVMatrix * vec4(wavePosition, 1.0);
    }
}