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
varying vec3 vVertex;
varying vec3 vNormal;

void main() {
    // Base vertex position
    vec3 position = aVertexPosition;
    
    // Calculate height ratio (0 at bottom, 1 at top)
    float heightRatio = position.y / 3.0;
    
    // More complex undulation with multiple frequencies
    float time = timeFactor * waveSpeed + phaseOffset;
    
    // Primary undulation
    float wave1 = sin(time + position.y * 5.0) * waveIntensity * heightRatio;
    
    // Secondary undulation with different frequency
    float wave2 = cos(time * 1.5 + position.y * 3.0) * waveIntensity * 0.7 * heightRatio;
    
    // Tertiary fine detail undulation
    float wave3 = sin(time * 2.5 + position.y * 8.0) * waveIntensity * 0.3 * heightRatio;
    
    // Apply undulation effect, stronger at the top of the flame
    position.x += wave1 + wave2 + wave3;
    position.z += wave1 * 0.8 + wave2 * 0.6 + wave3 * 0.4;
    
    // Add some vertical motion too
    position.y += sin(time * 0.8) * waveIntensity * 0.2 * heightRatio;
    
    // Pass along variables
    vTextureCoord = aTextureCoord;
    vVertex = position;
    vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
    
    // Calculate final position
    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
}
