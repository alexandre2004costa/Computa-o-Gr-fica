#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;

void main() {
    vec3 position = aVertexPosition;
    
    // Movimento ondulatório usando timeFactor
    float wave1 = sin(18.0 * position.x + timeFactor * 2.0) * 0.1;
    float wave2 = cos(24.0 * position.y + timeFactor * 1.5) * 0.08;
    float wave3 = sin(32.0 * (position.x + position.y) + timeFactor * 2.8) * 0.05;
    
    // Aplica o deslocamento
    position.x += wave1;
    position.y += position.y * (wave2 + wave3); // Mais movimento no topo
    position.z += wave3;

    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
    vTextureCoord = aTextureCoord;
}
