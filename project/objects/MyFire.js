import { CGFobject, CGFshader, CGFappearance } from '../../lib/CGF.js';
import { MyFlame } from '../figures/MyFlame.js';

export class MyFire extends CGFobject {
    constructor(scene, x = 0, y = 0, z = 0, intensity = 1.0) {
        super(scene);
        this.position = { x, y, z };
        this.intensity = intensity;
        
        this.flameGeometry = new MyFlame(this.scene, 16, 10);
        
        this.initFlames();
        this.initMaterials();
        this.initShaders();
        
        this.startTime = Date.now() / 1000;
        this.lastTime = this.startTime;
    }

    initFlames() {
        const numFlames = Math.round(3 + this.intensity * 2); 
        
        this.flameOffsets = new Array(numFlames);
        this.flameScales = new Array(numFlames);
        this.flameAnimations = new Array(numFlames);

        for (let i = 0; i < numFlames; i++) {
            const angle = (i / numFlames) * 2 * Math.PI;
            const distanceFromCenter = 0.8 * Math.random() + 0.5;

            this.flameOffsets[i] = {
                x: Math.cos(angle) * distanceFromCenter,
                y: 0,
                z: Math.sin(angle) * distanceFromCenter
            };

            this.flameScales[i] = {
                x: 1.0 + Math.random() * 0.3,
                y: Math.random() * 2.0 + 1.5,
                z: 1.0 + Math.random() * 0.3
            };

            this.flameAnimations[i] = {
                speed: 2.0 + Math.random() * 2.0,
                intensity: 0.2 + Math.random() * 0.2,
                phase: Math.random() * Math.PI * 2
            };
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
        const currentTime = Date.now() / 1000;
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.shader.setUniformsValues({ 
            timeFactor: t 
        });
        
        if (Math.random() < 0.02) {  
            const flameIndex = Math.floor(Math.random() * this.flameOffsets.length);
            this.flameAnimations[flameIndex].speed = 2.0 + Math.random() * 2.0;
            this.flameAnimations[flameIndex].intensity = 0.2 + Math.random() * 0.3;
        }
    }
    

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        
        this.scene.setActiveShader(this.shader);
        this.fireMaterial.apply();
        
        for (let i = 0; i < this.flameOffsets.length; i++) {
            this.scene.pushMatrix();
            
            const offset = this.flameOffsets[i];
            const scale = this.flameScales[i];
            const anim = this.flameAnimations[i];
            
            this.scene.translate(offset.x, offset.y, offset.z);
            this.scene.rotate(anim.phase, 0, 1, 0);
            this.scene.scale(scale.x, scale.y, scale.z);
            
            this.shader.setUniformsValues({
                waveSpeed: anim.speed,
                waveIntensity: anim.intensity,
                phaseOffset: anim.phase
            });
            
            this.flameGeometry.display();
            
            this.scene.popMatrix();
        }
        
        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();
    }
}