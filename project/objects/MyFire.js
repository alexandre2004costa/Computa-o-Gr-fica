import { CGFobject } from '../../lib/CGF.js';
import { MyFlame } from './MyFlame.js';

export class MyFire extends CGFobject {
    constructor(scene, x = 0, y = 0, z = 0, scale = 1.0) {
        super(scene);
        this.position = { x, y, z };
        this.scale = scale;
        
        this.flames = [
            new MyFlame(scene, 0, 0, 0, 3),  
            new MyFlame(scene, 0.03, 0, 0.03, 0.9),
            new MyFlame(scene, -0.03, 0, -0.03, 0.7)
        ];

        this.flameConfigs = [
            { scale: 3.5, rotationSpeed: 0.008, waveAmplitude: 0.02 },  
            { scale: 2.0, rotationSpeed: 0.015, waveAmplitude: 0.03 }, 
            { scale: 1.6, rotationSpeed: 0.02, waveAmplitude: 0.04 }    
        ];

        this.flameRotations = this.flames.map(() => Math.random() * Math.PI * 2);
    }

    update(t) {
        this.flames.forEach((flame, index) => {
            const config = this.flameConfigs[index];
            
            this.flameRotations[index] += Math.sin(t * 0.001) * config.rotationSpeed;
            
            const waveOffset = Math.sin(t * 0.002 + index * Math.PI/2) * config.waveAmplitude;
            flame.position.x += waveOffset;
            
            flame.update(t);
        });
    }

    display() {
        this.scene.pushMatrix();
        
        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.scale(this.scale, this.scale, this.scale);

        this.flames.forEach((flame, index) => {
            this.scene.pushMatrix();
            
            this.scene.rotate(this.flameRotations[index], 0, 1, 0);
            this.scene.scale(
                this.flameConfigs[index].scale,
                this.flameConfigs[index].scale,
                this.flameConfigs[index].scale
            );
            
            flame.display();
            
            this.scene.popMatrix();
        });

        this.scene.popMatrix();
    }

    setIntensity(intensity) {
        this.flames.forEach((flame, index) => {
            flame.intensity = intensity * this.flameConfigs[index].scale;
            flame.initShaders();
        });
    }

    setPosition(x, y, z) {
        this.position = { x, y, z };
    }
}