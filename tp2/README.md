# CG 2024/2025

## Group T05-G07

## TP 2 Notes
- In exercise 1, we created the Tangram parts in the scene and then created a class with everything together.

<br>

**Scene parts**

![Scene parts](screenshots/CG-t05-g07-tp2-1a.png)

**Tangram class**

![Tangram](screenshots/CG-t05-g07-tp2-1b.png)

<div align="center">
Figure 1 and 2: Tangram
</div>
<br>
<br>

- In Exercise 2, a unit cube was constructed by defining double-sided triangles for each face, ensuring no face was overlooked. This approach guarantees all faces are visible and properly rendered after rotating the cube around the X-axis for alignment. The cube was then rotated around the X-axis to align its faces parallel to the XZ plane, ensuring proper visibility and orientation.

![MyUnitCube](screenshots/CG-t05-g07-tp2-2.png)

<div align="center">
Figure 3: MyUnitCube with MyTangram on top 
</div>

<br>
<br>

- In exercise 3, we created a new class called MyQuad as a subclass of CGFobject, representing a unit square centered at the origin. We then developed another class, MyUnitCubeQuad, which is composed of objects of the MyQuad class. In the display() function of MyUnitCubeQuad, we used geometric transformation functions to render the MyQuad object as the six faces of a unit cube. Finally, we tested the implementation by replacing the previously created cube in the scene with this new cube.

![MyUnitCube](screenshots/CG-t05-g07-tp2-3.png)

<div align="center">
Figure 3: MyUnitCubeQuad with MyTangram on top 
</div>

<br>