attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float timeFactor;
uniform sampler2D uWaterMask;
uniform float waveHeight;
uniform float waveFrequency;

varying vec2 vTextureCoord;
varying float isWater;

void main() {
    // Passar as coordenadas de textura para o fragment shader
    vTextureCoord = aTextureCoord;
    
    // Verificar se estamos na área do lago (preta na máscara)
    vec4 maskColor = texture2D(uWaterMask, aTextureCoord);
    isWater = 1.0 - maskColor.r; // Se for preto (0,0,0), isWater = 1.0
    
    // Posição base
    vec3 position = aVertexPosition;
    
    // Adicionar ondulações apenas à água
    if (isWater > 0.5) {
        // Criar ondulações na água usando sin e cos
        float waveX = sin(aTextureCoord.x * waveFrequency + timeFactor) * 
                     cos(aTextureCoord.y * waveFrequency + timeFactor);
                     
        // Ajustar posição Y (altura) para criar o efeito de ondas
        position.y += waveX * waveHeight;
    }
    
    // Calcular a posição final do vértice
    gl_Position = uPMatrix * uMVMatrix * vec4(position, 1.0);
}