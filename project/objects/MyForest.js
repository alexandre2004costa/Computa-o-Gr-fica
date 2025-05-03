import { CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyTree } from './MyTree.js';

export class MyForest extends CGFobject {
    constructor(scene, numRows, numCols) {
        super(scene);
        this.scene = scene;
        this.numRows = numRows;
        this.numCols = numCols;
        this.width = 20;
        this.depth = 20;
        this.rowSpacing = this.width / this.numRows;
        this.colSpacing = this.depth / this.numCols;
        
        this.loadSharedTextures();
        this.createTrees();
    }
    
    loadSharedTextures() {
        this.trunkTextures = [
            new CGFtexture(this.scene, "images/trunk1.jpg"),
            new CGFtexture(this.scene, "images/trunk2.jpg")
        ];
        
        this.foliageTextures = [
            new CGFtexture(this.scene, "images/foliage1.jpg"),
            new CGFtexture(this.scene, "images/foliage2.jpg"),
            new CGFtexture(this.scene, "images/foliage3.jpg")
        ];
    }
    
    createTrees() {
        this.trees = [];
        
        for (let row = 0; row < this.numRows; row++) {
            for (let col = 0; col < this.numCols; col++) {
                // Random tree parameters
                const trunkRadius = this.randomInRange(0.2, 0.5);
                const treeHeight = this.randomInRange(3, 6);
                const tiltAngle = this.randomInRange(0, 5);
                const tiltAxis = Math.random() > 0.5 ? 'X' : 'Z';
                
                // Generate varied green shades for foliage
                const greenBase = this.randomInRange(0.3, 0.8);
                const foliageColor = [
                    greenBase * 0.4,
                    greenBase,
                    greenBase * 0.4
                ];
                
                // Random offset for position to make forest look more natural
                const offsetX = this.randomInRange(-0.3, 0.3) * this.rowSpacing;
                const offsetZ = this.randomInRange(-0.3, 0.3) * this.colSpacing;
                
                const posX = row * this.rowSpacing - this.width/2 + this.rowSpacing/2 + offsetX;
                const posZ = col * this.colSpacing - this.depth/2 + this.colSpacing/2 + offsetZ;
                
                const tree = new MyTree(
                    this.scene,
                    trunkRadius,
                    treeHeight,
                    tiltAngle,
                    tiltAxis,
                    foliageColor
                );
                
                // Assign textures from the shared pools
                tree.trunkTexture = this.trunkTextures[Math.floor(Math.random() * this.trunkTextures.length)];
                tree.foliageTexture = this.foliageTextures[Math.floor(Math.random() * this.foliageTextures.length)];
                tree.initMaterials(); // Reinitialize materials with new textures
                
                this.trees.push({
                    tree: tree,
                    x: posX,
                    z: posZ
                });
            }
        }
    }
    
    randomInRange(min, max) {
        return min + Math.random() * (max - min);
    }
    
    display() {
        for (const treeInfo of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeInfo.x, 0, treeInfo.z);
            treeInfo.tree.display();
            this.scene.popMatrix();
        }
    }
}