import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from '../figures/MyCylinder.js';
import { MyPyramid } from '../figures/MyPyramid.js';

export class MyTree extends CGFobject {
    constructor(scene, trunkRadius, treeHeight, tiltAngle, tiltAxis, foliageColor, trunkTexture, foliageTexture) {
        super(scene);
        
        // Store parameters
        this.scene = scene;
        this.trunkRadius = trunkRadius;
        this.treeHeight = treeHeight;
        this.tiltAngle = tiltAngle * Math.PI / 180; // Convert to radians
        this.tiltAxis = tiltAxis.toUpperCase();
        this.foliageColor = foliageColor;
        
        // Derived parameters
        this.trunkHeight = treeHeight * 0.4; // 40% of total height
        this.foliageHeight = treeHeight * 0.8; // 80% of total height
        
        // Calculate number of pyramid layers based on foliage height
        this.numPyramids = Math.max(1, Math.floor(this.foliageHeight / 2));
        
        // Create trunk and foliage shapes
        this.trunk = new MyCylinder(scene, 8, 1);
        this.pyramids = [];
        
        // Calculate pyramid parameters
        for (let i = 0; i < this.numPyramids; i++) {
            // Radius decreases as we go up the tree
            const factor = 1 - (i / this.numPyramids) * 0.4; // 0.6 to 1.0
            const pyramidRadius = trunkRadius * 2.5 * factor;
            const pyramidHeight = this.foliageHeight / this.numPyramids;
            
            this.pyramids.push(new MyPyramid(scene, 4, pyramidHeight));
        }
        
        // Create materials
        this.initMaterials(trunkTexture, foliageTexture);
    }
    
    initMaterials(trunkTexture, foliageTexture) {
        // Trunk material
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.trunkAppearance.setDiffuse(0.7, 0.7, 0.7, 1);
        this.trunkAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.trunkAppearance.setShininess(5);
        
        if (trunkTexture) {
            this.trunkTexture = trunkTexture;
            this.trunkAppearance.setTexture(this.trunkTexture);
            this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
        
        // Foliage material
        this.foliageAppearance = new CGFappearance(this.scene);
        this.foliageAppearance.setAmbient(0.2, 0.2, 0.2, 1);
        this.foliageAppearance.setDiffuse(
            this.foliageColor[0],
            this.foliageColor[1],
            this.foliageColor[2],
            1
        );
        this.foliageAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.foliageAppearance.setShininess(10);
        
        if (foliageTexture) {
            this.foliageTexture = foliageTexture;
            this.foliageAppearance.setTexture(this.foliageTexture);
            this.foliageAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
    }
    
    display() {
        this.scene.pushMatrix();
        
        // Apply tree tilt
        if (this.tiltAxis === 'X') {
            this.scene.rotate(this.tiltAngle, 1, 0, 0);
        } else {
            this.scene.rotate(this.tiltAngle, 0, 0, 1);
        }
        
        // Draw trunk
        this.scene.pushMatrix();
        this.scene.scale(this.trunkRadius, this.trunkHeight, this.trunkRadius);
        this.trunkAppearance.apply();
        this.trunk.display();
        this.scene.popMatrix();
        
        // Draw foliage (pyramid layers)
        this.foliageAppearance.apply();
        
        for (let i = 0; i < this.numPyramids; i++) {
            const factor = 1 - (i / this.numPyramids) * 0.4; // 0.6 to 1.0
            const pyramidRadius = this.trunkRadius * 2.5 * factor;
            const pyramidHeight = this.foliageHeight / this.numPyramids;
            const pyramidY = this.trunkHeight * 0.8 + i * pyramidHeight;
            
            this.scene.pushMatrix();
            this.scene.translate(0, pyramidY, 0);
            this.scene.scale(pyramidRadius, 1, pyramidRadius);
            this.pyramids[i].display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}