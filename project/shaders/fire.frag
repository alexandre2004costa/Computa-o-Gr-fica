#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vVertex;
varying vec3 vNormal;

uniform float timeFactor;
uniform vec4 baseColor;
uniform float intensity;
uniform float waveIntensity;

// Função para gerar ruído Perlin simplificado
float noise(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.5432))) * 43758.5453);
}

void main() {
    // Proporção de altura para coloração baseada em altura
    float heightRatio = vVertex.y / 3.0;
    
    // Crie uma variação de cores mais realista baseada na física do fogo
    vec4 baseFlame = vec4(0.05, 0.05, 0.1, 0.9);         // Base escura/azulada
    vec4 hotBase = vec4(0.8, 0.1, 0.1, 0.95);            // Vermelho quente na base
    vec4 midFlame = vec4(1.0, 0.4, 0.1, 0.9);            // Laranja médio
    vec4 hotMid = vec4(1.0, 0.7, 0.2, 0.8);              // Amarelo-laranja
    vec4 tipFlame = vec4(1.0, 0.9, 0.5, 0.7);            // Amarelo nas pontas
    vec4 hotTip = vec4(1.0, 1.0, 0.95, 0.5);             // Quase branco no núcleo mais quente
    
    // Gerar várias camadas de ruído para textura mais complexa
    float noise1 = noise(vec3(vVertex.x * 5.0, vVertex.y * 8.0, vVertex.z * 5.0 + timeFactor));
    float noise2 = noise(vec3(vVertex.x * 12.0, vVertex.y * 6.0, vVertex.z * 12.0 + timeFactor * 1.5));
    float noise3 = noise(vec3(vVertex.x * 18.0, vVertex.y * 14.0, vVertex.z * 18.0 + timeFactor * 0.7));
    
    // Combinar ruídos para efeito mais rico
    float combinedNoise = noise1 * 0.6 + noise2 * 0.3 + noise3 * 0.1;
    
    // Calcular distância radial do centro da chama para efeito de núcleo
    float radialDist = length(vec2(vVertex.x, vVertex.z));
    float coreFactor = smoothstep(0.8, 0.0, radialDist) * (1.0 - heightRatio * 0.5);
    
    // Criar efeito de pulsação ao longo do tempo
    float pulsate = sin(timeFactor * 3.0) * 0.1 + 0.9;
    
    // Gerar cor baseada na altura e distância radial
    vec4 color;
    
    if (heightRatio < 0.2) {
        // Base da chama - mistura de azul escuro para vermelho
        color = mix(baseFlame, hotBase, heightRatio * 5.0);
    } else if (heightRatio < 0.4) {
        // Parte inferior - vermelho para laranja
        color = mix(hotBase, midFlame, (heightRatio - 0.2) * 5.0);
    } else if (heightRatio < 0.7) {
        // Meio da chama - laranja para amarelo
        color = mix(midFlame, hotMid, (heightRatio - 0.4) * 3.33);
    } else if (heightRatio < 0.9) {
        // Parte superior - amarelo para branco
        color = mix(hotMid, tipFlame, (heightRatio - 0.7) * 5.0);
    } else {
        // Ponta da chama - branco transparente
        color = mix(tipFlame, hotTip, (heightRatio - 0.9) * 10.0);
        // Reduzir alfa na ponta para efeito de desvanecimento
        color.a *= (1.0 - (heightRatio - 0.9) * 5.0);
    }
    
    // Adicionar variação baseada no ruído
    color.rgb = mix(color.rgb, color.rgb * 1.3, combinedNoise * 0.4);
    
    // Efeito de núcleo mais quente
    color.rgb = mix(color.rgb, hotTip.rgb, coreFactor * 0.7);
    
    // Adicionar efeito de tremulação (flickering)
    float flicker = sin(timeFactor * 15.0) * 0.07 + 
                   sin(timeFactor * 7.3) * 0.05 +
                   sin(timeFactor * 3.7) * 0.03 + 1.0;
    
    color.rgb *= flicker * pulsate;
    
    // Aumentar brilho baseado na intensidade do fogo
    color.rgb *= (0.7 + intensity * 0.3);
    
    // Ajustar alfa para criar bordas mais suaves
    color.a *= smoothstep(1.0, 0.0, radialDist * 1.5) * (1.0 - pow(heightRatio, 1.5)) * 0.95;
    
    // Aplicar um efeito de emissão mais forte no centro
    color.rgb += coreFactor * 0.3 * vec3(1.0, 0.7, 0.3) * intensity;
    
    gl_FragColor = color;
}
