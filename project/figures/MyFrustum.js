import { CGFobject } from '../../lib/CGF.js';
import { MyHexagon } from './MyHexagon.js';

/**
 * MyFrustum - Creates a frustum with hexagonal bases
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} slices - Number of sides (default: 6)
 * @param {Number} height - Height of the frustum
 * @param {Number} bottomRadius - Radius of the bottom face
 * @param {Number} topRadius - Radius of the top face
 */
export class MyFrustum extends CGFobject {
    constructor(scene, slices = 6, height = 1, bottomRadius = 1, topRadius = 0.5) {
        super(scene);
        this.slices = slices;
        this.height = height;
        this.bottomRadius = bottomRadius;
        this.topRadius = topRadius;

        this.base = new MyHexagon(scene);
        this.initBuffers();
    }


    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const angleStep = (2 * Math.PI) / this.slices;

        // Generate lateral faces
        for (let i = 0; i < this.slices; i++) {
            const angle = i * angleStep;
            const nextAngle = angle + angleStep;

            // Calculate bottom and top vertices for current face
            const x1b = this.bottomRadius * Math.cos(angle);
            const z1b = this.bottomRadius * Math.sin(angle);
            const x2b = this.bottomRadius * Math.cos(nextAngle);
            const z2b = this.bottomRadius * Math.sin(nextAngle);

            const x1t = this.topRadius * Math.cos(angle);
            const z1t = this.topRadius * Math.sin(angle);
            const x2t = this.topRadius * Math.cos(nextAngle);
            const z2t = this.topRadius * Math.sin(nextAngle);

            const baseIndex = this.vertices.length / 3;

            // Add vertices for two triangles forming a quad face
            this.vertices.push(x1b, 0, z1b);
            this.vertices.push(x1t, this.height, z1t);
            this.vertices.push(x2b, 0, z2b);

            this.vertices.push(x1t, this.height, z1t);
            this.vertices.push(x2t, this.height, z2t);
            this.vertices.push(x2b, 0, z2b);

            // Calculate face normal
            const normal = this.computeFaceNormal(
                [x1b, 0, z1b],
                [x1t, this.height, z1t],
                [x2b, 0, z2b]
            );

            // Apply the same normal to all vertices of this face
            for (let j = 0; j < 6; j++) {
                this.normals.push(...normal);
            }

            // Add texture coordinates
            this.texCoords.push(i / this.slices, 1);          
            this.texCoords.push(i / this.slices, 0);          
            this.texCoords.push((i + 1) / this.slices, 1);    
            
            this.texCoords.push(i / this.slices, 0);          
            this.texCoords.push((i + 1) / this.slices, 0);   
            this.texCoords.push((i + 1) / this.slices, 1);    

            // Add indices for the two triangles
            this.indices.push(baseIndex, baseIndex + 1, baseIndex + 2);
            this.indices.push(baseIndex + 3, baseIndex + 4, baseIndex + 5);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * Computes normal vector for a triangular face
     * @param {Array} p1 - First vertex coordinates
     * @param {Array} p2 - Second vertex coordinates
     * @param {Array} p3 - Third vertex coordinates
     * @returns {Array} Normalized normal vector
     */
    
    computeFaceNormal(p1, p2, p3) {
        const u = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
        const v = [p3[0] - p1[0], p3[1] - p1[1], p3[2] - p1[2]];
        const nx = u[1] * v[2] - u[2] * v[1];
        const ny = u[2] * v[0] - u[0] * v[2];
        const nz = u[0] * v[1] - u[1] * v[0];
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / length, ny / length, nz / length];
    }

    /**
     * Displays the frustum with a bottom base
     */
    display() {
        // Display lateral faces
        super.display();

        // Display bottom base
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 1, 0, 0); 
        this.scene.scale(this.bottomRadius, this.bottomRadius, 1); 
        this.base.display();
        this.scene.popMatrix();
    }
}