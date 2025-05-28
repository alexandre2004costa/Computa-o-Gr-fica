#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vTimeFactor;

uniform float intensity;

vec3 palette( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d )
{
    return a + b*cos( 6.283185*(c*t+d) );
}

void main() {
    // Fire palette parameters - adjusted for more dramatic fire effect
    vec3 a = vec3(0.5, 0.0, 0.0);    // base color (more red)
    vec3 b = vec3(0.8, 0.3, 0.0);    // color variation
    vec3 c = vec3(0.9, 0.5, 0.0);    // color frequency
    vec3 d = vec3(0.0, 0.2, 0.4);    // color phase

    // Create better animated noise pattern
    float noise = fract(sin(dot(vTextureCoord.xy + vTimeFactor * 0.2, 
                              vec2(12.9898, 78.233))) * 43758.5453);
    
    // Add vertical gradient
    float gradient = 1.0 - vTextureCoord.y;
    noise = noise * gradient;
    
    // Use palette function to generate fire colors
    vec3 fireColor = palette(noise, a, b, c, d);
    
    // Enhance fire effect
    fireColor = pow(fireColor, vec3(1.2)) * vec3(1.5, 0.8, 0.3);
    
    // Fade out at the top
    float alpha = smoothstep(1.0, 0.0, vTextureCoord.y);
    
    // Apply intensity and alpha
    vec4 finalColor = vec4(fireColor, alpha) * intensity;
    
    gl_FragColor = finalColor;
}