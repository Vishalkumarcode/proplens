import {catalog} from '../../../lib/catalog';
export function GET(){return Response.json({mode:'fictional-demo',currency:'USD',firms:catalog});}
