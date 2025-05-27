import { CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyTree } from './MyTree.js';
import { MyFire } from './MyFire.js';
import { MyFlower } from './MyFlower.js';

export class MyForest extends CGFobject {
    constructor(scene, numRows, numCols, firePercentage = 0.3) {
        super(scene);
        this.scene = scene;
        this.numRows = numRows;
        this.numCols = numCols;
        this.width = 20;
        this.depth = 20;
        this.rowSpacing = this.width / this.numRows;
        this.colSpacing = this.depth / this.numCols;
        this.firePercentage = firePercentage;
        this.fireOn = true;

        this.loadSharedTextures();
        this.createSharedGeometries(); 
        this.createTrees();
        this.createFires();
        this.createFlowers();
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

    createSharedGeometries() {
        this.baseTree = new MyTree(this.scene, 0.3, 4, 0, 'X', [0.4, 0.8, 0.4]);
        
        this.baseFire = new MyFire(this.scene, 0, 0, 0, 1.0);
        
        this.baseFlower = new MyFlower(this.scene, 0.4, 0.1);
    }
    
    createTrees() {
        this.trees = [];
        for (let row = 0; row < this.numRows; row++) {
            for (let col = 0; col < this.numCols; col++) {
                const trunkRadius = this.randomInRange(0.2, 0.5);
                const treeHeight = this.randomInRange(3, 6);
                const tiltAngle = this.randomInRange(0, 5);
                const tiltAxis = Math.random() > 0.5 ? 'X' : 'Z';
                const greenBase = this.randomInRange(0.3, 0.8);
                const foliageColor = [
                    greenBase * 0.4,
                    greenBase,
                    greenBase * 0.4
                ];
                
                const offsetX = this.randomInRange(-0.3, 0.3) * this.rowSpacing;
                const offsetZ = this.randomInRange(-0.3, 0.3) * this.colSpacing;
                const posX = row * this.rowSpacing - this.width/2 + this.rowSpacing/2 + offsetX;
                const posZ = col * this.colSpacing - this.depth/2 + this.colSpacing/2 + offsetZ;
                
                const trunkTextureIndex = Math.floor(Math.random() * this.trunkTextures.length);
                const foliageTextureIndex = Math.floor(Math.random() * this.foliageTextures.length);
                
                this.trees.push({
                    x: posX,
                    z: posZ,
                    height: treeHeight,
                    trunkRadius: trunkRadius,
                    treeHeight: treeHeight,
                    tiltAngle: tiltAngle * Math.PI / 180,
                    tiltAxis: tiltAxis,
                    foliageColor: foliageColor,
                    trunkTextureIndex: trunkTextureIndex,
                    foliageTextureIndex: foliageTextureIndex,
                    onFire: false
                });
            }
        }
    }
    
    createFires() {
        const totalTrees = this.trees.length;
        const numFireTrees = Math.floor(totalTrees * this.firePercentage);
        const treeIndices = Array.from({ length: totalTrees }, (_, i) => i);
        this.shuffleArray(treeIndices);
        const fireIndices = treeIndices.slice(0, numFireTrees);
        this.fires = [];
        
        for (const index of fireIndices) {
            const treeInfo = this.trees[index];
            treeInfo.onFire = true;
            const numFires = Math.floor(this.randomInRange(2, 4)); // Increased number of triangles for better coverage
            
            for (let i = 0; i < numFires; i++) {
                const fireOffsetX = this.randomInRange(-0.5, 0.5);
                const fireOffsetZ = this.randomInRange(-0.5, 0.5);
                const fireHeight = this.randomInRange(0.5, 2.0); // Varied heights for more natural look
                const fireScale = this.randomInRange(0.3, 0.6); // Adjusted scale for triangles
                const intensity = this.randomInRange(0.6, 1.0); // Increased minimum intensity
                
                this.fires.push({
                    x: treeInfo.x + fireOffsetX,
                    y: fireHeight,
                    z: treeInfo.z + fireOffsetZ,
                    scale: fireScale,
                    intensity: intensity,
                    rotation: Math.random() * Math.PI * 2 // Add rotation for variety
                });
            }
        }
    }
    
    createFlowers() {
        this.flowers = [];
        const colors = [
            [1.0, 0.4, 0.7],   
            [0.8, 0.2, 0.5],   
            [0.7, 0.4, 1.0],   
            [1.0, 0.6, 0.8],  
        ];
        
        for (let i = 0; i < this.numRows * this.numCols; i++) {
            const stemHeight = 0.3 + Math.random() * 0.2;
            const petalSize = 0.08 + Math.random() * 0.04;
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            
            const nearestTree = this.trees[Math.floor(Math.random() * this.trees.length)];
            const x = nearestTree.x + (Math.random() * 2 - 1) * 2; 
            const z = nearestTree.z + (Math.random() * 2 - 1) * 2;
            
            this.flowers.push({
                position: [x, 1, z],
                stemHeight: stemHeight,
                petalSize: petalSize,
                color: randomColor
            });
        }
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    randomInRange(min, max) {
        return min + Math.random() * (max - min);
    }
    
    update(t) {
        this.baseFire.update(t); // Update fire shader time factor
    }
    
    display() {
        for (const treeInfo of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeInfo.x, 0, treeInfo.z);
            
            if (treeInfo.tiltAngle !== 0) {
                if (treeInfo.tiltAxis === 'X') {
                    this.scene.rotate(treeInfo.tiltAngle, 1, 0, 0);
                } else if (treeInfo.tiltAxis === 'Z') {
                    this.scene.rotate(treeInfo.tiltAngle, 0, 0, 1);
                }
            }
            
            this.baseTree.updateProperties(
                treeInfo.trunkRadius,
                treeInfo.treeHeight,
                treeInfo.tiltAngle,
                treeInfo.tiltAxis,
                treeInfo.foliageColor
            );
            
            this.baseTree.trunkTexture = this.trunkTextures[treeInfo.trunkTextureIndex];
            this.baseTree.foliageTexture = this.foliageTextures[treeInfo.foliageTextureIndex];
            this.baseTree.initMaterials();
            
            this.baseTree.display();
            this.scene.popMatrix();
        }
        
        if (this.fireOn) {
            for (const fireInfo of this.fires) {
                this.scene.pushMatrix();
                this.scene.translate(fireInfo.x, fireInfo.y, fireInfo.z);
                
                // Apply individual rotation for each fire
                this.scene.rotate(fireInfo.rotation, 0, 1, 0);
                
                // Scale differently in height for better flame shape
                this.scene.scale(
                    fireInfo.scale, 
                    fireInfo.scale * 1.5, // Higher vertical scale
                    fireInfo.scale
                );
                
                // Update fire properties
                this.baseFire.position = { 
                    x: fireInfo.x, 
                    y: fireInfo.y, 
                    z: fireInfo.z 
                };
                this.baseFire.intensity = fireInfo.intensity;
                
                // Display the fire
                this.baseFire.display();
                this.scene.popMatrix();
            }
        }
        
        for (const flowerInfo of this.flowers) {
            this.scene.pushMatrix();
            this.scene.translate(...flowerInfo.position);
            
            this.baseFlower.updateProperties(1.0, 0.02);
            this.baseFlower.stemHeight = flowerInfo.stemHeight;
            this.baseFlower.petalSize = flowerInfo.petalSize;
            this.baseFlower.setPetalColor(...flowerInfo.color);
            
            this.baseFlower.display();
            this.scene.popMatrix();
        }
    }

    isHeliInForest(heliX, heliZ) {
        return heliX >= 77 && heliX <= 186 && 
            heliZ >= -78 && heliZ <= 18;
    }
}