#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D grassSampler;
uniform sampler2D waterSampler;
uniform sampler2D maskSampler;
uniform float time;

varying vec2 vTextureCoord;

void main() {
    // Verificar se as coordenadas são válidas
    if (vTextureCoord.x < 0.0 || vTextureCoord.x > 1.0 || 
        vTextureCoord.y < 0.0 || vTextureCoord.y > 1.0) {
        gl_FragColor = vec4(1.0, 0.0, 1.0, 1.0); // Magenta para debug
        return;
    }
    
    // Ler a máscara
    vec4 maskColor = texture2D(maskSampler, vTextureCoord);
    float mask = maskColor.r;
    
    // Texturas - relva usa coordenadas diretas (sem repetição)
    vec2 grassCoord = vTextureCoord; // Uma única textura de relva
    
    // Água mantém a animação e repetição
    vec2 waterCoord = mod(vTextureCoord * 5.0, 1.0);
    waterCoord.x += sin(time * 0.5) * 0.05;
    waterCoord.y += cos(time * 0.3) * 0.05;
    waterCoord = mod(waterCoord, 1.0);
    
    vec4 grassColor = texture2D(grassSampler, grassCoord);
    vec4 waterColor = texture2D(waterSampler, waterCoord);
    
    // Garantir que as cores têm alpha 1.0
    grassColor.a = 1.0;
    waterColor.a = 1.0;
    
    // Mix simples
    vec4 finalColor;
    if (mask > 0.5) {
        finalColor = grassColor;
    } else {
        finalColor = waterColor;
    }
    
    // Garantir alpha final
    finalColor.a = 1.0;
    gl_FragColor = finalColor;
}