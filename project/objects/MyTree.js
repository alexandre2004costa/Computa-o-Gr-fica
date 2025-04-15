import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinderWithBase } from '../figures/MyCylinderWithBase.js';
import { MyPyramidWithBase } from '../figures/MyPyramidWithBase.js';

export class MyTree extends CGFobject {
    constructor(scene, trunkRadius, treeHeight, tiltAngle, tiltAxis, foliageColor, trunkTexture, foliageTexture) {
        super(scene);
        
        // Store parameters
        this.scene = scene;
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.tiltAngle = tiltAngle * Math.PI / 180; 
        this.tiltAxis = tiltAxis.toUpperCase();
        this.foliageColor = foliageColor;
        
        
        this.trunkHeight = treeHeight * 0.3; 
        this.foliageHeight = treeHeight * 0.7; 
        
        // Determine number of pyramid layers based on tree height
        this.numPyramids = Math.max(4, Math.floor(this.treeHeight / 1.5));
        
        // Create shapes
        this.trunk = new MyCylinderWithBase(scene, 8, 1);
        this.pyramids = [];
        
        for (let i = 0; i < this.numPyramids; i++) {
            this.pyramids.push(new MyPyramidWithBase(scene, 4, 1));
        }
        
        // Create materials
        this.initMaterials(trunkTexture, foliageTexture);
    }
    
    initMaterials(trunkTexture, foliageTexture) {
        // Trunk material - brown color
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.2, 0.1, 0.05, 1);
        this.trunkAppearance.setDiffuse(0.6, 0.3, 0.1, 1); // Brown color
        this.trunkAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.trunkAppearance.setShininess(3);
        
        if (trunkTexture) {
            this.trunkTexture = trunkTexture;
            this.trunkAppearance.setTexture(this.trunkTexture);
            this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
        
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
        
        if (foliageTexture) {
            this.foliageTexture = foliageTexture;
            this.foliageAppearance.setTexture(this.foliageTexture);
            this.foliageAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Apply tree tilt (only if needed)
        if (this.tiltAngle !== 0) {
            if (this.tiltAxis === 'X') {
                this.scene.rotate(this.tiltAngle, 1, 0, 0);
            } else if (this.tiltAxis === 'Z') {
                this.scene.rotate(this.tiltAngle, 0, 0, 1);
            }
        }
        
        this.trunkAppearance.apply();
        this.scene.pushMatrix();

        // Create a cone shape by scaling the cylinder
        // Base width
        const baseScale = this.trunkRadius;
        // Top width (smaller than base)
        const topScale = this.trunkRadius * 0.5;

        // The trick is to use a shader or modify the cylinder vertices
        // Since we can't do that easily, we'll fake it with scaling
        this.scene.translate(0, this.trunkHeight/2, 0);  // <-- This line needs to change
        this.scene.scale(baseScale, this.trunkHeight, baseScale);
        
        
        
        // Apply custom scaling to create conical effect
        this.scene.pushMatrix();
        this.scene.scale(1, 1, 1);
        this.trunk.display();
        this.scene.popMatrix();
        
        this.scene.popMatrix();
        
        // Draw foliage pyramids
        this.foliageAppearance.apply();
        
        // Parameters for foliage
        const pyramidSpacing = this.foliageHeight / this.numPyramids * 0.8; // Spacing between pyramid centers
        const baseRadius = this.trunkRadius * 3; // Base pyramid radius
        const radiusReduction = 0.15; // How much to reduce radius for each level
        
        // Draw each pyramid layer
        for (let i = 0; i < this.numPyramids; i++) {
            const currentRadius = baseRadius * (1 - i * radiusReduction);
            const yPos = this.trunkHeight * 0.8 + i * pyramidSpacing;
            const pyramidHeight = this.foliageHeight / this.numPyramids * 1.5; // Make them overlap
            
            this.scene.pushMatrix();
            this.scene.translate(0, yPos, 0);
            this.scene.scale(currentRadius, pyramidHeight, currentRadius);
            this.pyramids[i].display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}