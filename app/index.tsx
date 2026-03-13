import { View, Text, Button, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { crearTablas } from "../database/db";

export default function Home() {

const router = useRouter();

useEffect(()=>{
  crearTablas();
},[]);

return (

<View style={styles.container}>

<Text style={styles.titulo}>MENU</Text>

<View style={styles.boton}>
<Button
title="Programas"
onPress={()=> router.push("/programa")}
/>
</View>

<View style={styles.boton}>
<Button
title="Estudiantes"
onPress={()=> router.push("/estudiante")}
/>
</View>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
justifyContent:"center",
alignItems:"center",
backgroundColor:"#f5f5f5",
padding:20
},

titulo:{
fontSize:28,
fontWeight:"bold",
marginBottom:40
},

boton:{
width:"70%",
marginBottom:20
}

});