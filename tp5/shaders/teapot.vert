
attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;
uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float normScale;
uniform float timeFactor;

varying vec4 vertex;

void main() {
    vec3 offset = vec3(normScale * sin(timeFactor), 0.0, 0.0);
    vec3 position = aVertexPosition + offset;
    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
    vertex = gl_Position;
}