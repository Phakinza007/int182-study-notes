---
title: "Neural Networks และ Deep Learning"
week: 11
type: lecture
date: 2026-10-30
tags: [neural-networks, deep-learning, gradient-descent]
---
> อ้างอิงสไลด์ Lecture 11 An Introduction to Neural Networks และ transcript คาบ G2 วันที่ 30 ต.ค. 2026 เลขหน้าด้านล่างนับจากหน้าแรกของ PDF

## 01 Perceptron และเส้นแบ่งคลาส

Perceptron คำนวณผลรวมถ่วงน้ำหนัก `z = w·x + b` แล้วใช้ activation function กำหนด output โดย `w` คือ weights และ `b` คือ bias ตัวอย่าง AND gate ในสไลด์มี output เป็น 1 เมื่อ input ทั้งสองเป็น 1

Perceptron เดี่ยวใช้เส้นหรือระนาบแบ่งคลาส จึงทำงานได้กับคลาสที่ **linearly separable** ตัวอย่างสำคัญคือ AND แยกได้ด้วยเส้นเดียว แต่ XOR แยกด้วยเส้นเดียวไม่ได้ (PDF หน้า 6–7, 23–39)

## 02 จาก neuron เดียวเป็นหลายชั้น

**Input layer** รับ features, **hidden layers** สร้างตัวแทนข้อมูลระหว่างทาง และ **output layer** ให้ค่าทำนาย ในแต่ละชั้นคำนวณ `h = f(Wx + b)` โดย `f` เป็น activation เช่น sigmoid, tanh หรือ ReLU สไลด์ย้ำว่าเมื่อซ้อนเพียงการแปลงเชิงเส้นและ bias ผลรวมยังยุบเป็นการแปลงแบบเดียวได้ จึงต้องมี **nonlinear activation** เพื่อเรียนรู้ขอบเขตที่ซับซ้อนขึ้น (หน้า 39–52)

## 03 โมเดลเรียนรู้อย่างไร

1. **Forward pass** คำนวณ prediction จาก input ผ่านแต่ละชั้น
2. **Loss** วัดความคลาดเคลื่อนระหว่าง prediction กับ target
3. **Backpropagation** คำนวณ gradient ของ loss ย้อนผ่านชั้นต่าง ๆ
4. **Gradient descent** ใช้ gradient ปรับพารามิเตอร์ เช่น `w_new = w_old − η × gradient` โดย `η` คือ learning rate

![วงจรฝึก Neural Network จากทำนายและวัด loss ไปสู่การหา gradient และอัปเดต weights](./assets/w11-neural-networks/w11-training-loop.svg)

Learning rate กำหนดขนาดก้าวเมื่อเทียบกับ gradient ก้าวเล็กมากฝึกได้ช้า ส่วนก้าวใหญ่มากอาจข้ามบริเวณ loss ต่ำ ในคาบมีการพูดถึง SGD และสไลด์เปรียบเทียบการใช้ข้อมูลย่อยเพื่ออัปเดตพารามิเตอร์ (หน้า 54–63)

## 04 จับคู่สถาปัตยกรรมกับงาน

| สถาปัตยกรรม | แนวคิดและตัวอย่างจากสไลด์ |
|---|---|
| MLP | ชั้นรับส่งข้อมูลไปข้างหน้า ใช้กับความสัมพันธ์ input–output เช่น ทำนายราคาบ้าน |
| CNN | เรียนรู้ kernels เพื่อจับลวดลายเฉพาะที่ เช่น จำแนกภาพแมวกับสุนัข |
| RNN | ส่งสถานะย้อนกลับไปใช้กับข้อมูลลำดับ |
| Autoencoder | เข้ารหัสข้อมูลเป็นตัวแทนแล้วถอดกลับ เช่น งานบีบอัดภาพ |

## 05 อ่าน training curves

- **Underfitting** เมื่อโมเดลยังเรียนรู้ข้อมูลฝึกได้ไม่ดีและ training loss ยังสูง
- **Overfitting** เมื่อ training loss ต่ำ แต่ validation loss สูงกว่ามาก หรือเริ่มสูงขึ้นขณะที่ training loss ลดต่อ
- ดูทั้งระดับ loss และแนวโน้มตาม epoch ความต่างระหว่างเส้นอย่างเดียวไม่พอสำหรับสรุปสภาพโมเดล (หน้า 78–84)

## 06 ตารางสรุปก่อนสอบ

| คำถาม | จุดจำ |
|---|---|
| Perceptron เดี่ยวแยก XOR ได้ไหม | ไม่ได้ด้วยเส้นแบ่งเดียว |
| ทำไม hidden layer ใช้ nonlinear activation | ให้โมเดลแทนความสัมพันธ์ที่ซับซ้อนขึ้น |
| Backpropagation ทำอะไร | คำนวณ gradients |
| Gradient descent ทำอะไร | ใช้ gradients อัปเดต weights |
| Training loss ลด แต่ validation loss สูงขึ้น | สัญญาณของ overfitting |
