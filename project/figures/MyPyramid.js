import { CGFobject } from '../../lib/CGF.js';

/**
 * MyPyramid - Creates a pyramid with customizable number of sides
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 */
export class MyPyramid extends CGFobject {
    constructor(scene) {
        super(scene);
        this.slices = 6; // Number of sides
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        // Calculate angle based on number of sides
        const alphaAng = (2 * Math.PI) / this.slices; 
        let ang = 0;

        // Generate triangular faces for the pyramid
        for (let i = 0; i < this.slices; i++) {
            const nextAng = ang + alphaAng;

            // Calculate vertices for current face
            const x1 = Math.cos(ang);
            const z1 = Math.sin(ang);
            const x2 = Math.cos(nextAng);
            const z2 = Math.sin(nextAng);

            // Add apex and two points on base for this face
            this.vertices.push(0, 1, 0); // Apex
            this.vertices.push(x1, 0, z1); // Base point 1
            this.vertices.push(x2, 0, z2); // Base point 2

            // Calculate vertices for normal computation
            const v1 = [x1, 0, z1];
            const v2 = [x2, 0, z2];
            const apex = [0, 1, 0];

            // Compute normal for this face
            const normal = this.computeNormal(apex, v2, v1); 

            // Add the same normal to all vertices of this face
            this.normals.push(...normal);
            this.normals.push(...normal);
            this.normals.push(...normal);

            // Add texture coordinates
            this.texCoords.push(0.5, 0); // Apex
            this.texCoords.push(0.5 + x1 * 0.5, 0.5 - z1 * 0.5); // Base point 1
            this.texCoords.push(0.5 + x2 * 0.5, 0.5 - z2 * 0.5); // Base point 2

            // Add indices for this face (counter-clockwise)
            const baseIndex = i * 3;
            this.indices.push(baseIndex, baseIndex + 2, baseIndex + 1); 

            ang = nextAng;
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Computes normal vector for a triangle face
     * @param {Array} v1 - First vertex coordinates
     * @param {Array} v2 - Second vertex coordinates
     * @param {Array} v3 - Third vertex coordinates
     * @returns {Array} Normalized normal vector
     */
    computeNormal(v1, v2, v3) {
        const u = [
            v2[0] - v1[0],
            v2[1] - v1[1],
            v2[2] - v1[2]
        ];
        const v = [
            v3[0] - v1[0],
            v3[1] - v1[1],
            v3[2] - v1[2]
        ];

        // Cross product to get normal vector
        const normal = [
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0]
        ];

        // Normalize the normal vector
        const length = Math.sqrt(normal[0] ** 2 + normal[1] ** 2 + normal[2] ** 2);
        return [normal[0] / length, normal[1] / length, normal[2] / length];
    }
}