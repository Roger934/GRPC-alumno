const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const { error } = require('console');
const path = require('path');


// Cargamos proto
const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, 'alumnos.proto'),
    {
        keepCase: true,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true
    }
);

const alumnosProto = grpc.loadPackageDefinition(packageDefinition).alumnos;

// Creamos cliente
const client = new alumnosProto.AlumnoService(
    'localhost:50051',
    grpc.credentials.createInsecure()
);


const alumno = {
    matricula: 50, 
    nombre: 'Juan Pérez',
    edad: 20,
    estatus:true,
    calificaciones: [85, 90, 78], 

    direccion: {
        calle: "Morelos", 
        numero: 15, 
        colonia: "Centro", 
        ciudad: "Ciudad de México", 
        estado: "CDMX", 
        cp: "06000"
    }, 

    contacto: {
        email: "juan.perez@example.com", 
        telefono: "555-1234"}, 

    inscripcion: {
        carrera: "Ingeniería en Sistemas", 
        semestre: 4, 
        anioIngreso: 2022
    }, 
};

// Opcion 1

// client.CrearAlumno(alumnoNuevo, (error, response) => {
//     if (error) {
//         console.error('Error al crear alumno:', error);
//         return;
//     }
//     console.log('Alumno creado:', response);
// });

// client.ListarAlumnos({}, (error, response) => {
//     if (error) {
//         console.error('Error al listar alumnos:', error);
//         return;
//     }
//     console.log('Lista de alumnos:', response.alumnos);
// });


// Opcion 2

client.CrearAlumno(alumno, (error, response) => {
    console.log('Crear: ', response);

    client.ListarAlumnos({}, (error, response) => {
        console.log('Listar: ', response.alumnos);

        client.ObtenerAlumno({ matricula: 50 }, (error, response) => {
            console.log('Obtener: ', response);

            alumno.nombre = "Roger Actualizado";
            alumno.calificaciones = [80, 80, 80];

            client.ActualizarAlumno(alumno, (error, response) => {
                console.log('Actualizar: ', response);

                client.ListarAlumnos({}, (error, response) => {
                    console.log('Listar después de actualizar: ', response.alumnos);

                    client.EliminarAlumno({ matricula: 50 }, (error, response) => {
                        console.log('Eliminar: ', response);

                        client.ListarAlumnos({}, (error, response) => {
                            console.log('Listar final: ', response.alumnos);
                        });
                    });
                });
            });
        });
    });
});


