import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';

export class MyLandingBase extends CGFobject {
    constructor(scene, width, height, bucketEmptyMaterial, bucketFullMaterial) {
        super(scene);
        this.width = width;
        this.bucketEmptyMaterial = bucketEmptyMaterial;
        this.bucketFullMaterial = bucketFullMaterial;
        this.showBucket = false;
        this.emptyBucket = true;
        this.bucketRotation = 0;
        this.isReleasingWater = false;
        this.height = height;
        this.maxBucketHeight = height * 5;

        this.bucketHeight = -this.width * 0.5;
        this.scale = this.bucketHeight * 0.5;
        this.bucketObjectHeight = this.width * 1.5;
        
        this.bucket = new MyCone(scene, 16, 
            this.width * 0.7, 
            this.width * 0.6, 
            true, true, this.bucketObjectHeight);

        this.bucketConnector = new MyCone(scene, 20, this.width * 0.03, this.width * 0.03, false, false);
        this.leg = new MyCone(scene, 8, width * 0.05, width * 0.05, true, true);
        
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.2, 0.2, 0.2, 1);
        this.material.setDiffuse(0.7, 0.7, 0.7, 1);
        this.material.setSpecular(0.5, 0.5, 0.5, 1);
        this.material.setShininess(30);
        this.material.loadTexture('images/rotor.png');
        this.material.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.material.apply();

        const baseX = this.width * 0.8;
        const baseZ = this.width * 0.5;

        for (let x of [-1, 1]) {
            for (let z of [-1, 1]) {
                this.scene.pushMatrix();
                this.scene.translate(x * this.width * 0.8, 0, z * this.width * 0.5);
                this.scene.scale(1, this.width * 0.8, 1);
                this.leg.display();
                this.scene.popMatrix();

                const start = { x: x * baseX, y: 0, z: z * baseZ };
                const end = { x: 0, y: -this.width/this.scale, z: 0 };

                // Directions
                const dx = end.x - start.x;
                const dy = end.y - start.y;
                const dz = end.z - start.z;
                const length = Math.sqrt(dx*dx + dy*dy + dz*dz);
                const angleY = Math.atan2(dx, dz);
                const angleX = Math.atan2(dy, Math.sqrt(dx*dx + dz*dz));

                this.scene.pushMatrix();
                this.scene.translate(start.x, start.y, start.z);
                this.scene.rotate(Math.PI, 1, 0, 0);
                this.scene.rotate(-angleY, 0, 1, 0);
                this.scene.rotate(angleX, 1, 0, 0);
                this.scene.scale(0.5, length*this.scale, 0.5);
                this.bucketConnector.display(); 
                this.scene.popMatrix();
                    }
        }

        for (let z of [-1, 1]) {
            this.scene.pushMatrix();
            this.scene.translate(this.width, 0, z * this.width * 0.5);
            this.scene.rotate(Math.PI/2, 0, 0, 1);
            this.scene.scale(1, this.width * 2, 1);
            this.leg.display();
            this.scene.popMatrix();
        }

        for (let z of [-1, 1]) {
            this.scene.pushMatrix();
            this.scene.translate(this.width * 1.5, this.width/2, z * this.width * 0.5);
            this.scene.rotate(Math.PI/2 + Math.PI/4, 0, 0, 1);
            this.scene.scale(1, this.width/1.3, 1);
            
            this.leg.display();

            
            this.scene.popMatrix();

            
        }
        
        if (this.showBucket){
            this.scene.pushMatrix();
            this.scene.translate(0, -this.bucketHeight, 0);
            this.scene.rotate(Math.PI, 1, 0, 0);
            this.scene.rotate(this.bucketRotation, 1, 0, 0); 
            if (this.emptyBucket) {
                this.bucketEmptyMaterial.apply();
            } else {
                this.bucketFullMaterial.apply();
            }
            this.bucket.display();
            this.scene.popMatrix();
        }
        
    }
}