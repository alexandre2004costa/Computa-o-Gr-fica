import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyPyramidWithBase } from '../figures/MyPyramidWithBase.js';
import { MyConeTrunk } from '../figures/MyConeTrunk.js';

export class MyTree extends CGFobject {
    constructor(scene, trunkRadius, treeHeight, tiltAngle, tiltAxis, foliageColor) {
        super(scene);
        
        this.scene = scene;
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.tiltAngle = tiltAngle * Math.PI / 180; 
        this.tiltAxis = tiltAxis.toUpperCase();
        this.foliageColor = foliageColor;
        
        this.trunkHeight = treeHeight * 0.2; 
        this.foliageHeight = treeHeight * 0.8; 
        
        this.numPyramids = Math.max(4, Math.floor(this.treeHeight / 1.5));
        
        const topRadius = this.trunkRadius * 0.6;
        this.trunk = new MyConeTrunk(scene, 8, this.trunkRadius, topRadius, true, true);
        
        this.pyramids = [];
        
        for (let i = 0; i < this.numPyramids; i++) {
            this.pyramids.push(new MyPyramidWithBase(scene, 4, 1));
        }
        
        this.initMaterials();
    }
    
    initMaterials() {
        // Trunk material - brown color
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.2, 0.1, 0.05, 1);
        this.trunkAppearance.setDiffuse(0.6, 0.3, 0.1, 1);
        this.trunkAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.trunkAppearance.setShininess(3);
        
        // Foliage material - green color
        this.foliageAppearance = new CGFappearance(this.scene);
        this.foliageAppearance.setAmbient(0.1, 0.2, 0.1, 1);
        this.foliageAppearance.setDiffuse(
            this.foliageColor[0],
            this.foliageColor[1],
            this.foliageColor[2],
            1
        );
        this.foliageAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.foliageAppearance.setShininess(5);
    }
    
    display() {
        this.scene.pushMatrix();
        
        if (this.tiltAngle !== 0) {
            if (this.tiltAxis === 'X') {
                this.scene.rotate(this.tiltAngle, 1, 0, 0);
            } else if (this.tiltAxis === 'Z') {
                this.scene.rotate(this.tiltAngle, 0, 0, 1);
            }
        }
        
        this.trunkAppearance.apply();
        this.scene.pushMatrix();
        
        this.scene.translate(0, this.trunkHeight/2, 0);
        this.scene.scale(1, this.trunkHeight, 1);
        this.trunk.display();
        this.scene.popMatrix();
        
        // Foliage pyramids
        this.foliageAppearance.apply();
        
        // Foliage base
        const pyramidSpacing = this.foliageHeight / this.numPyramids * 0.8; 
        const baseRadius = this.trunkRadius * 3; 
        const radiusReduction = 0.15; 
        
        // Each pyramid layer
        for (let i = 0; i < this.numPyramids; i++) {
            const currentRadius = baseRadius * (1 - i * radiusReduction);
            const yPos = this.trunkHeight * 0.8 + i * pyramidSpacing;
            const pyramidHeight = this.foliageHeight / this.numPyramids * 1.5; 
            
            this.scene.pushMatrix();
            this.scene.translate(0, yPos, 0);
            this.scene.scale(currentRadius, pyramidHeight, currentRadius);
            this.pyramids[i].display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}