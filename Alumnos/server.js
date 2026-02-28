const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const fs = require('fs');

// Server
const server = new grpc.Server();

const path = require('path');
const { exit } = require('process');

const packageDefinition = protoLoader.loadSync(path.join(__dirname, 'alumnos.proto'), {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const alumnosProto = grpc.loadPackageDefinition(packageDefinition).alumnos;

server.addService(alumnosProto.AlumnoService.service, {
    CrearAlumno, 
    ObtenerAlumno,
    ActualizarAlumno, 
    EliminarAlumno, 
    ListarAlumnos
});

let alumnos = [];

function cargarAlumnos(){
    if(fs.existsSync('alumnos.json')){
        const data = fs.readFileSync('alumnos.json');
        alumnos = JSON.parse(data);
    }
}

function guardarAlumnos(){
    fs.writeFileSync('alumnos.json', JSON.stringify(alumnos, null, 2));
}


function CrearAlumno(call, callback){
    cargarAlumnos();

    let alumno = call.request;

    let suma = alumno.calificaciones.reduce((acc, val) => acc + val, 0);
    let total = alumno.calificaciones.length;
    let promedio =  total > 0 ? suma / total : 0;

    alumno.promedio = {
        valor: promedio,
        totalMaterias : total
    };

    alumnos.push(alumno);

    guardarAlumnos();

    callback(null, {
        exito: true,
        mensaje: 'Alumno creado exitosamente'
    });
}

function ObtenerAlumno(call, callback){
    cargarAlumnos();

    const matricula = call.request.matricula;

    const alumno = alumnos.find(a => a.matricula === matricula);

    if(!alumno){
        return callback({
            code: grpc.status.NOT_FOUND,
            message: 'Alumno no encontrado'
        });
    }

    return callback(null, alumno);
}

function ActualizarAlumno(call, callback){
    cargarAlumnos();

    const alumnoActualizado = call.request;

    const index = alumnos.findIndex(a => a.matricula === alumnoActualizado.matricula);

    if(index === -1){
        return callback(null, {
            exito: false,
            mensaje: 'Alumno no encontrado'
        });
    }

    let suma = alumnoActualizado.calificaciones.reduce((acc, val) => acc + val, 0);
    let total = alumnoActualizado.calificaciones.length;
    let promedio = total > 0 ? suma / total : 0;

    alumnoActualizado.promedio = {
        valor: promedio,
        totalMaterias: total
    };

    alumnos[index] = alumnoActualizado;

    guardarAlumnos();

    return callback(null, {
        exito: true,
        mensaje: 'Alumno actualizado exitosamente'
    });
}

function EliminarAlumno(call, callback) {
    cargarAlumnos();

    const matricula = call.request.matricula;

    const index = alumnos.findIndex(a => a.matricula === matricula);

    if (index === -1) {
        return callback(null, {
            exito: false,
            mensaje: 'Alumno no encontrado'
        });
    }

    alumnos.splice(index, 1);

    guardarAlumnos();

    callback(null, {
        exito: true,
        mensaje: 'Alumno eliminado exitosamente'
    });

}

function ListarAlumnos(call, callback){
    cargarAlumnos();

    callback(null, {alumnos: alumnos});    
}


server.bindAsync(
    '0.0.0.0:50051',
    grpc.ServerCredentials.createInsecure(), 
    () => {
        console.log('Servidor gRPC escuchando en el puerto 50051');
    }
);

