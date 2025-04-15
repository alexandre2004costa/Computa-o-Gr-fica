import { CGFobject } from '../../lib/CGF.js';

export class MyConeTrunk extends CGFobject {
    
    constructor(scene, slices = 8, bottomRadius = 1, topRadius = 0.5, bottomCap = true, topCap = true) {
        super(scene);
        this.slices = slices;
        this.bottomRadius = bottomRadius;
        this.topRadius = topRadius;
        this.bottomCap = bottomCap;
        this.topCap = topCap;
        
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
        
        if (this.bottomCap) {
            const centerIndex = this.vertices.length / 3;
            this.vertices.push(0, 0, 0);  
            this.normals.push(0, -1, 0);  
            this.texCoords.push(0.5, 0.5);
            
            for (let i = 0; i <= this.slices; i++) {
                const angle = i * angleStep;
                const x = Math.cos(angle) * this.bottomRadius;
                const z = Math.sin(angle) * this.bottomRadius;
                
                this.vertices.push(x, 0, z);
                this.normals.push(0, -1, 0);
                this.texCoords.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
                
                if (i < this.slices) {
                    this.indices.push(
                        centerIndex, 
                        centerIndex + i + 1, 
                        centerIndex + i + 2
                    );
                }
            }
        }
        
        if (this.topCap) {
            const centerIndex = this.vertices.length / 3;
            this.vertices.push(0, 1, 0);  
            this.normals.push(0, 1, 0);   
            this.texCoords.push(0.5, 0.5);
            
            for (let i = 0; i <= this.slices; i++) {
                const angle = i * angleStep;
                const x = Math.cos(angle) * this.topRadius;
                const z = Math.sin(angle) * this.topRadius;
                
                this.vertices.push(x, 1, z);
                this.normals.push(0, 1, 0);
                this.texCoords.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
                
                if (i < this.slices) {
                    this.indices.push(
                        centerIndex, 
                        centerIndex + i + 2, 
                        centerIndex + i + 1
                    );
                }
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}