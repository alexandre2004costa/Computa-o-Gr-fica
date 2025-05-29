import { CGFobject } from '../../lib/CGF.js';

/**
 * MyFlame - Creates a flame-shaped object using stacks and slices approach
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} slices - Number of divisions around the flame
 * @param {Number} stacks - Number of vertical divisions
 */
export class MyFlame extends CGFobject {
    constructor(scene, slices = 12, stacks = 8) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }


    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const deltaAlpha = 2 * Math.PI / this.slices;
        const deltaHeight = 1.0 / this.stacks;

        // Generate vertices in a radial pattern with varying radius
        for (let stack = 0; stack <= this.stacks; stack++) {
            const h = stack * deltaHeight;
            
            // Radius varies with height to create flame shape
            const radius = h * (1.0 - h) * 2.2; 
            
            for (let slice = 0; slice <= this.slices; slice++) {
                const alpha = slice * deltaAlpha;
                
                // Calculate vertex position
                const x = radius * Math.cos(alpha);
                const z = radius * Math.sin(alpha);
                const y = h * 3.0; // Stretch vertically
                
                this.vertices.push(x, y, z);
                
                // Calculate normals pointing outward and slightly up
                let nx = Math.cos(alpha);
                let ny = 0.5; 
                let nz = Math.sin(alpha);
                
                // Normalize the normal vector
                const len = Math.sqrt(nx*nx + ny*ny + nz*nz);
                nx /= len;
                ny /= len;
                nz /= len;
                
                this.normals.push(nx, ny, nz);
                
                // Calculate texture coordinates
                const u = slice / this.slices;
                const v = 1.0 - h; // Flip V for proper texture orientation -> ensuring that the texture will appear right-side-up
                
                this.texCoords.push(u, v);
            }
        }

        // Generate indices for triangle shapes
        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const a = stack * (this.slices + 1) + slice;
                const b = stack * (this.slices + 1) + slice + 1;
                const c = (stack + 1) * (this.slices + 1) + slice;
                const d = (stack + 1) * (this.slices + 1) + slice + 1;
                
                // Two triangles per grid cell
                this.indices.push(a, c, b);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}


