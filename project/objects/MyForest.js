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
                
                const tree = new MyTree(
                    this.scene,
                    trunkRadius,
                    treeHeight,
                    tiltAngle,
                    tiltAxis,
                    foliageColor
                );
                
                tree.trunkTexture = this.trunkTextures[Math.floor(Math.random() * this.trunkTextures.length)];
                tree.foliageTexture = this.foliageTextures[Math.floor(Math.random() * this.foliageTextures.length)];
                tree.initMaterials();
                
                this.trees.push({
                    tree: tree,
                    x: posX,
                    z: posZ,
                    height: treeHeight,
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
            const numFires = Math.floor(this.randomInRange(1, 3));
            
            for (let i = 0; i < numFires; i++) {
                const fireOffsetX = this.randomInRange(-0.7, 0.7);
                const fireOffsetZ = this.randomInRange(-0.7, 0.7);
                const fireHeight = 0;
                const fireScale = this.randomInRange(0.4, 0.7);
                
                const fire = new MyFire(
                    this.scene, 
                    treeInfo.x + fireOffsetX, 
                    fireHeight, 
                    treeInfo.z + fireOffsetZ
                );
                
                this.fires.push({
                    fire: fire,
                    scale: fireScale
                });
            }
        }
    }
    
    createFlowers() {
        this.flowers = [];
        for (let i = 0; i < this.numRows * this.numCols; i++) {
            const flower = new MyFlower(this.scene, 0.3 + Math.random() * 0.2, 0.08 + Math.random() * 0.04);
            
            const colors = [
                [1.0, 0.4, 0.7],   
                [0.8, 0.2, 0.5],   
                [0.7, 0.4, 1.0],   
                [1.0, 0.6, 0.8],  
            ];
            
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            flower.setPetalColor(...randomColor);
            
            const nearestTree = this.trees[Math.floor(Math.random() * this.trees.length)];
            const x = nearestTree.x + (Math.random() * 2 - 1) * 2; 
            const z = nearestTree.z + (Math.random() * 2 - 1) * 2;
            
            this.flowers.push({
                flower: flower,
                position: [x, 1, z]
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
        for (const fireInfo of this.fires) {
            fireInfo.fire.update(t);
        }
    }
    
    display() {
        for (const treeInfo of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeInfo.x, 0, treeInfo.z);
            treeInfo.tree.display();
            this.scene.popMatrix();
        }
        
        if (this.fireOn) {
            for (const fireInfo of this.fires) {
                this.scene.pushMatrix();
                const firePos = fireInfo.fire.position;
                this.scene.translate(firePos.x, firePos.y, firePos.z);
                this.scene.scale(fireInfo.scale, fireInfo.scale, fireInfo.scale);
                this.scene.translate(-firePos.x, -firePos.y, -firePos.z);
                fireInfo.fire.display();
                this.scene.popMatrix();
            }
        }
        
        for (const flowerInfo of this.flowers) {
            this.scene.pushMatrix();
            this.scene.translate(...flowerInfo.position);
            flowerInfo.flower.display();
            this.scene.popMatrix();
        }
    }

    isHeliInForest(heliX, heliZ) {
        return heliX >= 77 && heliX <= 186 && 
            heliZ >= -78 && heliZ <= 18;
    }
}