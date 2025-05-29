import { CGFobject } from '../../lib/CGF.js';

/**
 * MyCircle - Creates a circular disk with two faces
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} slices - Number of divisions around the circle
 */

export class MyCircle extends CGFobject {
    constructor(scene, slices = 36) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        // Center vertex for front face
        this.vertices = [0, 0, 0];
        this.indices = [];
        this.normals = [0, 0, 1];  // Front face normal
        this.texCoords = [0.5, 0.5];  // Center texture coordinate

        const angleInc = 2 * Math.PI / this.slices;
        
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleInc;
            const x = Math.cos(angle) * 0.5;
            const y = Math.sin(angle) * 0.5;
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);  // All front face normals point in +z
            this.texCoords.push(0.5 + x, 0.5 - y);
            
            // Create triangles connecting center to outer edges
            if (i < this.slices) {
                this.indices.push(0, i + 1, i + 2);
            }
        }

        // Center vertex for back face
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);  // Back face normal
        this.texCoords.push(0.5, 0.5);
        
        const backCenterIndex = this.slices + 2;
        
        // Generate back face vertices, normals and texture coordinates
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleInc;
            const x = Math.cos(angle) * 0.5;
            const y = Math.sin(angle) * 0.5;
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, -1);  // All back face normals point in -z
            this.texCoords.push(0.5 - x, 0.5 - y); 
            
            // Create triangles for back face (opposite winding)
            if (i < this.slices) {
                this.indices.push(backCenterIndex, backCenterIndex + i + 2, backCenterIndex + i + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}