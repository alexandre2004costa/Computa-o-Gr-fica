import { CGFobject } from '../../lib/CGF.js';
import { MyCircle } from './MyCircle.js';

export class MyCone extends CGFobject {
    
    constructor(scene, slices = 8, bottomRadius = 1, topRadius = 0.5, bottomCap = true, topCap = true, height = 1, drawInside = false) {
        super(scene);
        this.slices = slices;
        this.bottomRadius = bottomRadius;
        this.topRadius = topRadius;
        this.bottomCap = bottomCap;
        this.topCap = topCap;
        this.height = height;
        this.drawInside = drawInside; // New parameter for interior faces
        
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
        
        // Generate vertices for exterior faces
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const z = Math.sin(angle);
            
            // Bottom vertex
            this.vertices.push(x * this.bottomRadius, 0, z * this.bottomRadius);
            
            // Calculate normal for exterior face
            const dx = x * (this.bottomRadius - this.topRadius);
            const dy = 1;
            const dz = z * (this.bottomRadius - this.topRadius);
            const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const nx = dx / length;
            const ny = dy / length;
            const nz = dz / length;
            
            this.normals.push(nx, ny, nz);
            this.texCoords.push(i / this.slices, 1);
            
            // Top vertex
            this.vertices.push(x * this.topRadius, 1, z * this.topRadius);
            this.normals.push(nx, ny, nz);
            this.texCoords.push(i / this.slices, 0);
        }
        
        // Generate indices for exterior faces
        for (let i = 0; i < this.slices; i++) {
            const base = i * 2;
            this.indices.push(base, base + 1, base + 2);
            this.indices.push(base + 2, base + 1, base + 3);
        }
        
        // Generate interior faces if requested
        if (this.drawInside) {
            const vertexOffset = (this.slices + 1) * 2; // Offset for interior vertices
            
            // Generate vertices for interior faces (same positions, inverted normals)
            for (let i = 0; i <= this.slices; i++) {
                const angle = i * angleStep;
                const x = Math.cos(angle);
                const z = Math.sin(angle);
                
                // Bottom vertex (interior)
                this.vertices.push(x * this.bottomRadius, 0, z * this.bottomRadius);
                
                // Calculate inverted normal for interior face
                const dx = x * (this.bottomRadius - this.topRadius);
                const dy = 1;
                const dz = z * (this.bottomRadius - this.topRadius);
                const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
                const nx = -dx / length; // Inverted
                const ny = -dy / length; // Inverted
                const nz = -dz / length; // Inverted
                
                this.normals.push(nx, ny, nz);
                this.texCoords.push(i / this.slices, 1);
                
                // Top vertex (interior)
                this.vertices.push(x * this.topRadius, 1, z * this.topRadius);
                this.normals.push(nx, ny, nz);
                this.texCoords.push(i / this.slices, 0);
            }
            
            // Generate indices for interior faces (reversed winding order)
            for (let i = 0; i < this.slices; i++) {
                const base = vertexOffset + i * 2;
                this.indices.push(base, base + 2, base + 1); // Reversed winding
                this.indices.push(base + 2, base + 3, base + 1); // Reversed winding
            }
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