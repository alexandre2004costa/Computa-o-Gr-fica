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
        vec4 grassColor = texture2D(grassSampler, vTextureCoord);
        // Apply darkening factor to the grass (0.7 = 30% darker)
        grassColor.rgb *= 0.7;
        gl_FragColor = grassColor;
    } else {
        // Water area
        vec2 flowDirection = vec2(0.0, -1.0);
        vec2 scrolledCoord = vTextureCoord;
        
        scrolledCoord.y = fract(vTextureCoord.y + timeFactor * 0.1);
        
        vec4 waterColor = texture2D(waterSampler, scrolledCoord);
        vec4 grassColor = texture2D(grassSampler, vTextureCoord);
        
        vec3 waterTint = vec3(0.0, 0.2, 0.9); // More blue for the water
        waterColor.rgb = mix(waterColor.rgb, waterTint, 0.4); 
        waterColor.a = 0.5; // Transparency
        
        gl_FragColor = mix(grassColor, waterColor, waterColor.a);
    }
}
