import { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../database/db";

type Estudiante = {
cod: string;
nombre: string;
email: string;
programa: string;
};

export default function Estudiante(){

const [cod,setCod] = useState("");
const [nombre,setNombre] = useState("");
const [email,setEmail] = useState("");
const [programa,setPrograma] = useState("");
const [busqueda,setBusqueda] = useState("");
const [lista,setLista] = useState<Estudiante[]>([]);

useEffect(()=>{
buscar();
},[busqueda]);

const crear = ()=>{

try{

if(!cod || !nombre || !email || !programa){
alert("Complete todos los campos");
return;
}

const programaExiste = db.getFirstSync<{cod:string}>(
"SELECT cod FROM programas WHERE cod=?",
[programa]
);

if(!programaExiste){
alert("El programa no existe");
return;
}

const correoExiste = db.getFirstSync<{email:string}>(
"SELECT email FROM estudiantes WHERE email=?",
[email]
);

if(correoExiste){
alert("Ese correo ya está registrado");
return;
}

db.runSync(
"INSERT INTO estudiantes (cod,nombre,email,programa_cod) VALUES (?,?,?,?)",
[cod,nombre,email,programa]
);

buscar();

}catch(error){
console.log(error);
alert("Error al crear estudiante");
}

};

const buscar = ()=>{

try{

let resultado: Estudiante[];

if(busqueda.trim() === ""){

resultado = db.getAllSync<Estudiante>(
`SELECT e.cod,e.nombre,e.email,p.nombre as programa
FROM estudiantes e
JOIN programas p ON e.programa_cod = p.cod`
);

}else{

resultado = db.getAllSync<Estudiante>(
`SELECT e.cod,e.nombre,e.email,p.nombre as programa
FROM estudiantes e
JOIN programas p ON e.programa_cod = p.cod
WHERE e.cod LIKE ? OR e.nombre LIKE ?`,
[`%${busqueda}%`,`%${busqueda}%`]
);

}

setLista(resultado);

}catch(error){
console.log(error);
}

};

const modificar = ()=>{

try{

if(!cod){
alert("Ingrese el código del estudiante");
return;
}

const existe = db.getFirstSync<{cod:string}>(
"SELECT cod FROM estudiantes WHERE cod=?",
[cod]
);

if(!existe){
alert("El estudiante no existe");
return;
}

const correoRepetido = db.getFirstSync<{cod:string}>(
"SELECT cod FROM estudiantes WHERE email=? AND cod<>?",
[email,cod]
);

if(correoRepetido){
alert("Ese correo ya está en uso");
return;
}

db.runSync(
"UPDATE estudiantes SET nombre=?,email=? WHERE cod=?",
[nombre,email,cod]
);

buscar();

}catch(error){
console.log(error);
alert("Error al modificar");
}

};

const eliminar = ()=>{

try{

if(!cod && !nombre){
alert("Ingrese código o nombre");
return;
}

db.runSync(
"DELETE FROM estudiantes WHERE cod=? OR nombre=?",
[cod,nombre]
);

buscar();

}catch(error){
console.log(error);
alert("Error al eliminar");
}

};

return(

<View style={styles.container}>

<Text style={styles.titulo}>Estudiantes</Text>

<TextInput
style={styles.input}
placeholder="Codigo"
onChangeText={setCod}
/>

<TextInput
style={styles.input}
placeholder="Nombre"
onChangeText={setNombre}
/>

<TextInput
style={styles.input}
placeholder="Email"
onChangeText={setEmail}
/>

<TextInput
style={styles.input}
placeholder="Programa cod"
onChangeText={setPrograma}
/>

<View style={styles.botones}>

<Button title="Crear" onPress={crear}/>
<Button title="Modificar" onPress={modificar}/>
<Button title="Eliminar" onPress={eliminar}/>

</View>

<TextInput
style={styles.input}
placeholder="Buscar"
value={busqueda}
onChangeText={setBusqueda}
/>

<FlatList
data={lista}
keyExtractor={(item)=>item.cod}
renderItem={({item})=>(

<View style={styles.item}>

<Text style={styles.nombre}>
{item.cod} - {item.nombre}
</Text>

<Text>{item.email}</Text>

<Text style={styles.programa}>
Programa: {item.programa}
</Text>

</View>

)}
/>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
padding:20,
backgroundColor:"#f5f5f5"
},

titulo:{
fontSize:24,
fontWeight:"bold",
marginBottom:20,
textAlign:"center"
},

input:{
borderWidth:1,
borderColor:"#ccc",
padding:10,
marginBottom:10,
borderRadius:8,
backgroundColor:"#fff"
},

botones:{
flexDirection:"row",
justifyContent:"space-between",
marginBottom:10
},

item:{
backgroundColor:"#fff",
padding:12,
borderRadius:8,
marginTop:6
},

nombre:{
fontWeight:"bold",
fontSize:16
},

programa:{
color:"#555"
}

});