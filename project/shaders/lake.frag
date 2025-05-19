precision highp float;

varying vec2 vTextureCoord;
varying float isWater;

uniform sampler2D uTerrainTexture;
uniform sampler2D uWaterTexture;
uniform float timeFactor;

void main() {
    // Se for água (baseado no valor passado do vertex shader)
    if (isWater > 0.5) {
        // Coordenadas de textura animadas para a água
        vec2 movingCoords = vTextureCoord;
        
        // Adicionar movimento à textura da água
        movingCoords.s += sin(movingCoords.t * 10.0 + timeFactor * 0.05) * 0.01;
        movingCoords.t += cos(movingCoords.s * 10.0 + timeFactor * 0.05) * 0.01;
        
        // Aplicar textura da água com coordenadas animadas
        gl_FragColor = texture2D(uWaterTexture, movingCoords);
        
        // Adicionar um tom azulado para melhorar o efeito de água
        gl_FragColor.b = min(1.0, gl_FragColor.b * 1.2);
        gl_FragColor.a = 0.9; // Transparência leve
    } 
    // Se for terreno
    else {
        // Aplicar textura do terreno (relvado)
        gl_FragColor = texture2D(uTerrainTexture, vTextureCoord);
    }
}