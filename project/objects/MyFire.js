import { CGFobject, CGFshader, CGFappearance } from '../../lib/CGF.js';
import { MyFlame } from '../figures/MyFlame.js';

export class MyFire extends CGFobject {
    constructor(scene, x = 0, y = 0, z = 0, intensity = 1.0) {
        super(scene);
        this.position = { x, y, z };
        this.intensity = intensity;
        
        this.initFlames();
        this.initMaterials();
        this.initShaders();
        
        this.startTime = Date.now() / 1000;
    }
    

    initFlames() {
        this.flames = [];
        const numFlames = Math.round(10 + this.intensity * 10); 
        const flameInstance = new MyFlame(this.scene); 

        for (let i = 0; i < numFlames; i++) {
            const angle = (i / numFlames) * 2 * Math.PI;
            const distanceFromCenter = Math.max(0.8 * Math.random() + 0.5, 0.5);

            const xOffset = Math.cos(angle) * distanceFromCenter;
            const zOffset = Math.sin(angle) * distanceFromCenter;

            const height = Math.random() * 2.0 + 1.5;
            const scaleX = 1.0 + Math.random() * 0.3;
            const scaleZ = 1.0 + Math.random() * 0.3;

            const animationSpeed = 2.0 + Math.random() * 2.0;
            const waveIntensity = 0.2 + Math.random() * 0.2;
            const phaseOffset = Math.random() * Math.PI * 2;

            this.flames.push({
                triangle: flameInstance,
                offset: { x: xOffset, y: 0, z: zOffset },
                scale: { x: scaleX, y: height, z: scaleZ },
                animation: {
                    speed: animationSpeed,
                    intensity: waveIntensity,
                    phase: phaseOffset
                }
            });
        }
    }
    
    initMaterials() {
        this.fireMaterial = new CGFappearance(this.scene);
        
        const redValue = Math.min(0.8 + this.intensity * 0.2, 1.0);
        const greenValue = Math.min(0.4 + this.intensity * 0.3, 0.8);
        const blueValue = Math.min(0.1 + this.intensity * 0.1, 0.3);
        
        this.fireMaterial.setAmbient(redValue, greenValue, blueValue, 1.0);
        this.fireMaterial.setDiffuse(1.0, greenValue, blueValue, 1.0);
        this.fireMaterial.setSpecular(1.0, 0.7, 0.2, 1.0);
        this.fireMaterial.setShininess(80);
        this.fireMaterial.setEmission(1.0, greenValue, blueValue, 1.0);
    }
    

    initShaders() {
        this.shader = new CGFshader(this.scene.gl, "shaders/fire.vert", "shaders/fire.frag");
        this.shader.setUniformsValues({ 
            timeFactor: 0,
            baseColor: [1.0, 0.6 * this.intensity, 0.2 * this.intensity, 1.0],
            intensity: this.intensity
        });
    }
    
 
    update(t) {
        const currentTime = (Date.now() / 1000) - this.startTime;
        this.shader.setUniformsValues({ 
            timeFactor: currentTime 
        });
    }
    

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        
        this.scene.setActiveShader(this.shader);
        this.fireMaterial.apply();
        
        for (let flame of this.flames) {
            this.scene.pushMatrix();
            
            this.scene.translate(flame.offset.x, flame.offset.y, flame.offset.z);
            this.scene.rotate(flame.animation.phase, 0, 1, 0);
            this.scene.scale(flame.scale.x, flame.scale.y, flame.scale.z);
            
            this.shader.setUniformsValues({
                waveSpeed: flame.animation.speed,
                waveIntensity: flame.animation.intensity,
                phaseOffset: flame.animation.phase
            });
            
            flame.triangle.display();
            
            this.scene.popMatrix();
        }
        
        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();
    }
}