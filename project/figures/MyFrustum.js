import { CGFobject } from '../../lib/CGF.js';
import { MyHexagon } from './MyHexagon.js';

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

        for (let i = 0; i < this.slices; i++) {
            const angle = i * angleStep;
            const nextAngle = angle + angleStep;

            const x1b = this.bottomRadius * Math.cos(angle);
            const z1b = this.bottomRadius * Math.sin(angle);
            const x2b = this.bottomRadius * Math.cos(nextAngle);
            const z2b = this.bottomRadius * Math.sin(nextAngle);

            const x1t = this.topRadius * Math.cos(angle);
            const z1t = this.topRadius * Math.sin(angle);
            const x2t = this.topRadius * Math.cos(nextAngle);
            const z2t = this.topRadius * Math.sin(nextAngle);

            const baseIndex = this.vertices.length / 3;

            this.vertices.push(x1b, 0, z1b);
            this.vertices.push(x1t, this.height, z1t);
            this.vertices.push(x2b, 0, z2b);

            this.vertices.push(x1t, this.height, z1t);
            this.vertices.push(x2t, this.height, z2t);
            this.vertices.push(x2b, 0, z2b);

            const normal = this.computeFaceNormal(
                [x1b, 0, z1b],
                [x1t, this.height, z1t],
                [x2b, 0, z2b]
            );

            for (let j = 0; j < 6; j++) {
                this.normals.push(...normal);
            }

            this.texCoords.push(i / this.slices, 1);          
            this.texCoords.push(i / this.slices, 0);          
            this.texCoords.push((i + 1) / this.slices, 1);    
            
            this.texCoords.push(i / this.slices, 0);          
            this.texCoords.push((i + 1) / this.slices, 0);   
            this.texCoords.push((i + 1) / this.slices, 1);    

            this.indices.push(baseIndex, baseIndex + 1, baseIndex + 2);
            this.indices.push(baseIndex + 3, baseIndex + 4, baseIndex + 5);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    computeFaceNormal(p1, p2, p3) {
        const u = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
        const v = [p3[0] - p1[0], p3[1] - p1[1], p3[2] - p1[2]];
        const nx = u[1] * v[2] - u[2] * v[1];
        const ny = u[2] * v[0] - u[0] * v[2];
        const nz = u[0] * v[1] - u[1] * v[0];
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
        return [nx / length, ny / length, nz / length];
    }

    display() {
        // LATERAL FACES
        super.display();

        // BOTTOM BASE
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 1, 0, 0); 
        this.scene.scale(this.bottomRadius, this.bottomRadius, 1); 
        this.base.display();
        this.scene.popMatrix();

    }
}