#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D grassSampler;
uniform sampler2D waterSampler;
uniform sampler2D maskSampler;

uniform float timeFactor;

void main() {
    vec4 maskColor = texture2D(maskSampler, vTextureCoord);
    float mask = maskColor.r;

    if (mask > 0.5) {
        // Grass area
        gl_FragColor = texture2D(grassSampler, vTextureCoord);
    } else {
        // Water area
        vec2 flowDirection = vec2(0.0, -1.0);
        vec2 scrolledCoord = vTextureCoord;
        
        scrolledCoord.y = fract(vTextureCoord.y + timeFactor * 0.1);
        
        vec4 waterColor = texture2D(waterSampler, scrolledCoord);
        
        vec3 waterTint = vec3(0.2, 0.3, 0.8);
        waterColor.rgb = mix(waterColor.rgb, waterTint, 0.2);
        
        gl_FragColor = waterColor;
    }
}
