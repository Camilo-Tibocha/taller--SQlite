import { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../database/db";

type Programa = {
cod: string;
nombre: string;
};

type Estudiante = {
cod: string;
nombre: string;
email: string;
programa_cod: string;
};

export default function Programa(){

const [cod,setCod] = useState("");
const [nombre,setNombre] = useState("");
const [busqueda,setBusqueda] = useState("");
const [lista,setLista] = useState<Programa[]>([]);

useEffect(()=>{
buscar();
},[busqueda]);

const crear = ()=>{

try{

if(!cod || !nombre){
alert("Debe ingresar código y nombre");
return;
}

const existeNombre = db.getFirstSync<{nombre:string}>(
"SELECT nombre FROM programas WHERE nombre=?",
[nombre]
);

if(existeNombre){
alert("Ya existe un programa con ese nombre");
return;
}

db.runSync(
"INSERT INTO programas (cod,nombre) VALUES (?,?)",
[cod,nombre]
);

buscar();

}catch(error){
console.log(error);
alert("Error al crear programa");
}

};

const buscar = ()=>{

try{

let resultado: Programa[];

if(busqueda.trim() === ""){

resultado = db.getAllSync<Programa>(
"SELECT * FROM programas"
);

}else{

resultado = db.getAllSync<Programa>(
`SELECT * FROM programas
WHERE cod LIKE ? OR nombre LIKE ?`,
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
alert("Ingrese el código del programa");
return;
}

if(!nombre){
alert("Ingrese el nuevo nombre");
return;
}

const existe = db.getFirstSync<{cod:string}>(
"SELECT cod FROM programas WHERE cod=?",
[cod]
);

if(!existe){
alert("El programa no existe");
return;
}

const nombreRepetido = db.getFirstSync<{cod:string}>(
"SELECT cod FROM programas WHERE nombre=? AND cod<>?",
[nombre,cod]
);

if(nombreRepetido){
alert("Ya existe un programa con ese nombre");
return;
}

db.runSync(
"UPDATE programas SET nombre=? WHERE cod=?",
[nombre,cod]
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

const programa = db.getFirstSync<{cod:string}>(
"SELECT cod FROM programas WHERE cod=? OR nombre=?",
[cod,nombre]
);

if(!programa){
alert("Programa no encontrado");
return;
}

const estudiantes = db.getAllSync<Estudiante>(
"SELECT * FROM estudiantes WHERE programa_cod=?",
[programa.cod]
);

if(estudiantes.length > 0){
alert("No se puede eliminar el programa porque tiene estudiantes");
return;
}

db.runSync(
"DELETE FROM programas WHERE cod=? OR nombre=?",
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

<Text style={styles.titulo}>Programas</Text>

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
padding:10,
backgroundColor:"#fff",
borderRadius:8,
marginTop:5
},

nombre:{
fontWeight:"bold",
fontSize:16
}

});