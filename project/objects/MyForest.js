import { CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyTree } from './MyTree.js';
import { MyFire } from './MyFire.js';
import { MyFlower } from './MyFlower.js';
import { MyQuad } from '../figures/MyQuad.js';

/**
 * MyForest - Creates a forest with trees, flowers and optional fire effects
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} numRows - Number of rows in the forest grid
 * @param {Number} numCols - Number of columns in the forest grid
 * @param {Number} firePercentage - Percentage of trees that should be on fire (0-1)
 */
export class MyForest extends CGFobject {
    constructor(scene, numRows, numCols, firePercentage = 0.3) {
        super(scene);
        this.scene = scene;
        this.numRows = numRows;
        this.numCols = numCols;
        this.width = 15;
        this.depth = 10;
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
    
    /**
     * Loads shared textures for all forest elements
     */
    loadSharedTextures() {
        // Load trunk textures
        this.trunkTextures = [
            new CGFtexture(this.scene, "images/trunk1.jpg"),
            new CGFtexture(this.scene, "images/trunk2.jpg")
        ];
        
        // Load foliage textures
        this.foliageTextures = [
            new CGFtexture(this.scene, "images/foliage1.jpg"),
            new CGFtexture(this.scene, "images/foliage2.jpg"),
            new CGFtexture(this.scene, "images/foliage3.jpg")
        ];
    }

    /**
     * Creates shared geometries to be reused
     */
    createSharedGeometries() {
        // Base tree for instancing
        this.baseTree = new MyTree(this.scene, 0.3, 4, 0, 'X', [0.4, 0.8, 0.4]);
        
        // Base fire for instancing
        this.baseFire = new MyFire(this.scene, 0, 0, 0, 1.0);
        
        // Base flower for instancing
        this.baseFlower = new MyFlower(this.scene, 0.4, 0.1);
    }
    
    /**
     * Creates trees with randomized properties
     */
    createTrees() {
        this.trees = [];
        for (let row = 0; row < this.numRows; row++) {
            for (let col = 0; col < this.numCols; col++) {
                // Randomize tree properties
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
                
                // Add random positioning offset
                const offsetX = this.randomInRange(-0.3, 0.3) * this.rowSpacing;
                const offsetZ = this.randomInRange(-0.3, 0.3) * this.colSpacing;
                const posX = row * this.rowSpacing - this.width/2 + this.rowSpacing/2 + offsetX;
                const posZ = col * this.colSpacing - this.depth/2 + this.colSpacing/2 + offsetZ;
                
                // Select random textures
                const trunkTextureIndex = Math.floor(Math.random() * this.trunkTextures.length);
                const foliageTextureIndex = Math.floor(Math.random() * this.foliageTextures.length);
                
                // Store tree data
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
    
    /**
     * Creates fire effects around selected trees
     */
    createFires() {
        const totalTrees = this.trees.length;
        const numFireTrees = Math.floor(totalTrees * this.firePercentage);
        
        // Randomly select trees to be on fire
        const treeIndices = Array.from({ length: totalTrees }, (_, i) => i);
        this.shuffleArray(treeIndices);
        const fireIndices = treeIndices.slice(0, numFireTrees);
        this.fires = [];
        
        // Create fire effects for selected trees
        for (const index of fireIndices) {
            const treeInfo = this.trees[index];
            treeInfo.onFire = true;
            const numFires = Math.floor(this.randomInRange(1, 3));
            
            // Create multiple fire points around the tree
            for (let i = 0; i < numFires; i++) {
                const fireOffsetX = this.randomInRange(-0.7, 0.7);
                const fireOffsetZ = this.randomInRange(-0.7, 0.7);
                const fireHeight = -0.5; // Valor negativo para posicionar o fogo mais baixo
                const fireScale = this.randomInRange(0.4, 0.7);
                const intensity = this.randomInRange(0.4, 1.0);
                
                this.fires.push({
                    x: treeInfo.x + fireOffsetX,
                    y: fireHeight,
                    z: treeInfo.z + fireOffsetZ,
                    scale: fireScale,
                    intensity: intensity
                });
            }
        }
    }
    
    /**
     * Creates flowers with varying properties
     */
    createFlowers() {
        this.flowers = [];
        // Define flower color variations
        const colors = [
            [1.0, 0.4, 0.7],   // Pink
            [0.8, 0.2, 0.5],   // Magenta
            [0.7, 0.4, 1.0],   // Purple
            [1.0, 0.6, 0.8],   // Light pink
        ];
        
        // Create flowers scattered around trees
        for (let i = 0; i < this.numRows * this.numCols; i++) {
            const stemHeight = 0.3 + Math.random() * 0.2;
            const petalSize = 0.08 + Math.random() * 0.04;
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            
            // Position flower near a random tree
            const nearestTree = this.trees[Math.floor(Math.random() * this.trees.length)];
            const x = nearestTree.x + (Math.random() * 2 - 1) * 2; 
            const z = nearestTree.z + (Math.random() * 2 - 1) * 2;
            
            this.flowers.push({
                position: [x, 0.5, z],
                stemHeight: stemHeight,
                petalSize: petalSize,
                color: randomColor
            });
        }
    }
    
    /**
     * Randomly shuffles array elements (Fisher-Yates algorithm)
     * @param {Array} array - Array to shuffle
     * @returns {Array} Shuffled array
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    /**
     * Generates a random number in the specified range
     * @param {Number} min - Minimum value
     * @param {Number} max - Maximum value
     * @returns {Number} Random number between min and max
     */
    randomInRange(min, max) {
        return min + Math.random() * (max - min);
    }
    
    /**
     * Updates animations
     * @param {Number} t - Current time
     */
    update(t) {
        this.baseFire.update(t);
    }
    
    /**
     * Renders the forest with all its elements
     */
    display() {
        // Display trees
        this.scene.pushMatrix();
        this.scene.scale(this.scene.forestScale, this.scene.forestScale, this.scene.forestScale);
        for (const treeInfo of this.trees) {
            this.scene.pushMatrix();
            this.scene.translate(treeInfo.x, 0, treeInfo.z);
            
            // Apply tree tilt if specified
            if (treeInfo.tiltAngle !== 0) {
                if (treeInfo.tiltAxis === 'X') {
                    this.scene.rotate(treeInfo.tiltAngle, 1, 0, 0);
                } else if (treeInfo.tiltAxis === 'Z') {
                    this.scene.rotate(treeInfo.tiltAngle, 0, 0, 1);
                }
            }
            
            // Update tree properties before rendering
            this.baseTree.updateProperties(
                treeInfo.trunkRadius,
                treeInfo.treeHeight,
                treeInfo.tiltAngle,
                treeInfo.tiltAxis,
                treeInfo.onFire ? [0.15, 0.1, 0.05] : treeInfo.foliageColor
            );
            
            // Apply textures
            this.baseTree.trunkTexture = this.trunkTextures[treeInfo.trunkTextureIndex];
            this.baseTree.foliageTexture = this.foliageTextures[treeInfo.foliageTextureIndex];
            
            // Apply burnt appearance for trees on fire
            if (treeInfo.onFire) {
                this.baseTree.initBurntMaterials();
            } else {
                this.baseTree.initMaterials();
            }
            
            this.baseTree.display();
            this.scene.popMatrix();
        }
        
        // Display fires if enabled
        if (this.fireOn) {
            for (const fireInfo of this.fires) {
                this.scene.pushMatrix();
                this.scene.translate(fireInfo.x, fireInfo.y, fireInfo.z);
                this.scene.scale(fireInfo.scale, fireInfo.scale, fireInfo.scale);
                
                this.baseFire.intensity = fireInfo.intensity;
                this.baseFire.initMaterials();
                
                this.baseFire.display();
                this.scene.popMatrix();
            }
        }
        
        // Display flowers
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
        this.scene.popMatrix();
    }

    /**
     * Checks if helicopter is within forest boundaries
     * @param {Number} heliX - Helicopter X position
     * @param {Number} heliZ - Helicopter Z position
     * @param {Array} forestPosition - Forest position
     * @param {Number} forestScale - Forest scale
     * @returns {Boolean} True if helicopter is in forest
     */
    isHeliInForest(heliX, heliZ, forestPosition, forestScale) {
        const Zf = forestPosition.z + this.depth*forestScale/2;
        const Zi = forestPosition.z - this.depth*forestScale/2;
        const Xf = forestPosition.x + this.width*forestScale/2;
        const Xi = forestPosition.x - this.width*forestScale/2;
        if (heliX >= Xi && heliX <= Xf && heliZ >= Zi && heliZ <= Zf) return true;  
        return false;
    }
    
    /**
     * Updates the percentage of trees on fire
     * @param {Number} percentage - New fire percentage (0-1)
     */
    updateFirePercentage(percentage) {
        this.firePercentage = percentage;
        this.fires = [];
        for (const tree of this.trees) {
            tree.onFire = false;
        }
        if (this.firePercentage > 0) {
            this.createFires();
        }
    }
}