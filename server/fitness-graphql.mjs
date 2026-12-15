/** Esquema GraphQL mock real para la actividad de Semana 8. */
import { graphql, buildSchema } from 'graphql';
import { readFileSync } from 'node:fs';

export const fitnessData = JSON.parse(readFileSync(new URL('./data/fitness.json', import.meta.url), 'utf8'));
export const fitnessSchema = buildSchema(`
  type Ejercicio {
    id: ID!
    nombre: String!
    repeticiones: String!
    series: String!
    descanso: String!
    calorias: Int!
  }
  type Entrenamiento {
    id: ID!
    titulo: String!
    duracion: Int!
    categoria: String!
    nivel: String!
    emoji: String!
    color: String!
    resumen: String!
    equipamiento: String!
    descripcion: String!
    caloriasQuemadas: Int!
    ejercicios: [Ejercicio!]!
  }
  type Query {
    entrenamientos: [Entrenamiento!]!
    entrenamiento(id: ID!): Entrenamiento
  }
`);

const resolvers = {
  entrenamientos: () => fitnessData.detalles,
  entrenamiento: ({ id }) => fitnessData.detalles.find(item => item.id === id) || null,
};

export function executeFitnessGraphQL({ query, variables, operationName }) {
  return graphql({ schema: fitnessSchema, source: query, rootValue: resolvers, variableValues: variables, operationName });
}
