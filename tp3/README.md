# CG 2024/2025

## Group T05-G07

## TP 3 Notes

- In exercise 1, we used the figures constructed in previous practical classes to configure the normals to ensure that the lighting was consistent with the angles of the light and the observer. We also developed a material with a woody tone and discreet specular reflections.

<br>

![Wood Unit Cube](screenshots/CG-t05-g07-tp3-1.png)

<div align="center">
Figure 1: Wood Unit Cube
</div>
<br>
<br>

- In the second part of Exercise 1, in the MyTangram class we create a material for each of the pieces with a high specular component, and we apply the ‘Custom’ material to the Tangram piece created with MyDiamond, controllable in the interface.

![Tangram](screenshots/CG-t05-g07-tp3-2.png)

<div align="center">
Figure 2: MyTangram 
</div>

<br>
<br>

- For exercise 2, we build the prism by generating vertices for each slice and floor, using trigonometry to position the points along a cylinder. Indices and normals were calculated to form the faces and ensure adequate lighting at each vertex.
- The lighting was almost identical to **Constant Shading**, as the normal vectors on each face were kept uniform.

![Prism](screenshots/CG-t05-g07-tp3-3.png)

<div align="center">
Figure 3: MyPrism
</div>

<br>
<br>

- In exercise 3, to create the MyCylinder class, we used the code from the MyPrism class. We calculated vertices based on the slice angles, assigned normals perpendicular to the surface to smooth the lighting, and used a map to avoid duplicate vertices.

![Cylinder](screenshots/CG-t05-g07-tp3-4.png)

<div align="center">
Figure 4: MyCylinder
</div>

<br>
<br>


