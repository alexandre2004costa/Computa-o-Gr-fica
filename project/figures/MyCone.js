import { CGFobject } from '../../lib/CGF.js';
import { MyCircle } from './MyCircle.js';

export class MyCone extends CGFobject {
    
    constructor(scene, slices = 8, bottomRadius = 1, topRadius = 0.5, bottomCap = true, topCap = true, height = 1) {
        super(scene);
        this.slices = slices;
        this.bottomRadius = bottomRadius;
        this.topRadius = topRadius;
        this.bottomCap = bottomCap;
        this.topCap = topCap;
        this.height = height;
        
        if (this.bottomCap) {
            this.bottomCircle = new MyCircle(scene, slices);
        }
        
        if (this.topCap) {
            this.topCircle = new MyCircle(scene, slices);
        }
        
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];
        
        const angleStep = 2 * Math.PI / this.slices;
        
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const z = Math.sin(angle);
            
            this.vertices.push(x * this.bottomRadius, 0, z * this.bottomRadius);
            
            const dx = x * (this.bottomRadius - this.topRadius);
            const dy = 1;
            const dz = z * (this.bottomRadius - this.topRadius);
            const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const nx = dx / length;
            const ny = dy / length;
            const nz = dz / length;
            
            this.normals.push(nx, ny, nz);
            this.texCoords.push(i / this.slices, 1);
            
            this.vertices.push(x * this.topRadius, 1, z * this.topRadius);
            this.normals.push(nx, ny, nz);
            this.texCoords.push(i / this.slices, 0);
        }
        
        for (let i = 0; i < this.slices; i++) {
            const base = i * 2;
            this.indices.push(base, base + 1, base + 2);
            this.indices.push(base + 2, base + 1, base + 3);
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    
    display() {
        this.scene.pushMatrix();
        
        this.scene.scale(1, this.height, 1);
        this.scene.pushMatrix();
        super.display();
        this.scene.popMatrix();
        
        if (this.bottomCap) {
            this.scene.pushMatrix();
            this.scene.scale(this.bottomRadius * 2, 1, this.bottomRadius * 2);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0); 
            this.bottomCircle.display();
            this.scene.popMatrix();
        }
        
        if (this.topCap) {
            this.scene.pushMatrix();
            this.scene.scale(this.topRadius * 2, 1, this.topRadius * 2);
            this.scene.translate(0, 1, 0);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0); 
            this.topCircle.display();
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }
}