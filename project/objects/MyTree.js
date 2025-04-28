import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyPyramidWithBase } from '../figures/MyPyramidWithBase.js';
import { MyCone } from '../figures/MyCone.js';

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
        this.trunk = new MyCone(scene, 8, this.trunkRadius, topRadius, true, true);
        
        this.pyramids = [];
        for (let i = 0; i < this.numPyramids; i++) {
            this.pyramids.push(new MyPyramidWithBase(scene, 4, 1));
        }
        
        this.initTextures();
        this.initMaterials();
    }
    
    initTextures() {
        this.trunkTexture = new CGFtexture(this.scene, "images/trunk1.jpg");
        
        const foliageTextures = [
            "images/foliage1.jpg",
            "images/foliage2.jpg",
            "images/foliage3.jpg"
        ];
        
        const textureIndex = Math.floor(Math.random() * foliageTextures.length);
        this.foliageTexture = new CGFtexture(this.scene, foliageTextures[textureIndex]);
    }
    
    initMaterials() {
        // Trunk material with texture
        this.trunkAppearance = new CGFappearance(this.scene);
        this.trunkAppearance.setAmbient(0.3, 0.2, 0.1, 1);
        this.trunkAppearance.setDiffuse(0.6, 0.4, 0.2, 1);
        this.trunkAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.trunkAppearance.setShininess(3);
        this.trunkAppearance.setTexture(this.trunkTexture);
        this.trunkAppearance.setTextureWrap('REPEAT', 'REPEAT');
        
        // Foliage material with texture and color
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
        this.foliageAppearance.setTexture(this.foliageTexture);
        this.foliageAppearance.setTextureWrap('REPEAT', 'REPEAT');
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
    
        // Draw trunk
        this.trunkAppearance.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, this.trunkHeight/2, 0);
        this.scene.scale(1, this.trunkHeight, 1);
        this.trunk.display();
        this.scene.popMatrix();
    
        // Draw foliage
        this.foliageAppearance.apply();
    
        const pyramidSpacing = this.foliageHeight / this.numPyramids; // mais justo
        const baseRadius = this.trunkRadius * 3;
        const radiusReduction = 0.15;
    
        let accumulatedHeight = this.trunkHeight; // Começar acima do tronco
    
        for (let i = 0; i < this.numPyramids; i++) {
            const currentRadius = baseRadius * (1 - i * radiusReduction);
            const nextRadius = baseRadius * (1 - (i + 1) * radiusReduction);
    
            // Altura da pirâmide: distância entre bases (em Y)
            const pyramidHeight = pyramidSpacing * 1.5; // Mais achatada
    
            const visibleHeight = pyramidSpacing; // só a parte visível
    
            this.scene.pushMatrix();
            // Subir até onde começa esta camada
            this.scene.translate(0, accumulatedHeight, 0);
            this.scene.scale(currentRadius, visibleHeight, currentRadius);
            this.pyramids[i].display();
            this.scene.popMatrix();
    
            // Atualizar altura acumulada
            accumulatedHeight += visibleHeight * 0.9; // 0.9 para criar um pequeno overlap visual
        }
    
        this.scene.popMatrix();
    }
    
}