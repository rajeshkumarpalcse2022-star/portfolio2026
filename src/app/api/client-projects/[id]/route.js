import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ClientProject from '@/lib/models/ClientProject';
import { isAdmin } from '@/lib/auth';
import { errorResponse } from '@/lib/apiError';

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();

    const item = await ClientProject.findById(id);
    if (!item) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    if (body.title !== undefined) item.title = String(body.title);
    if (body.clientName !== undefined) item.clientName = String(body.clientName);
    if (body.clientEmail !== undefined) item.clientEmail = String(body.clientEmail);
    if (body.totalCost !== undefined) item.totalCost = Number(body.totalCost) || 0;
    if (body.status !== undefined && ['In Progress', 'On Hold', 'Completed'].includes(body.status)) {
      item.status = body.status;
    }

    // assign / remove engineers
    if (Array.isArray(body.engineers)) {
      item.engineers = body.engineers.map(String).map((s) => s.trim()).filter(Boolean);
    }

    // add client payment (server sets paidAt = now if not provided)
    if (body.addClientPayment) {
      const amount = Number(body.addClientPayment.amount) || 0;
      if (amount > 0) {
        item.clientPayments.push({
          amount,
          paidAt: body.addClientPayment.paidAt ? new Date(body.addClientPayment.paidAt) : new Date(),
        });
      }
    }
    // remove client payment by index
    if (typeof body.removeClientPayment === 'number') {
      item.clientPayments.splice(body.removeClientPayment, 1);
    }

    // add engineer payment
    if (body.addEngineerPayment) {
      const engineer = String(body.addEngineerPayment.engineer || '').trim();
      const amount = Number(body.addEngineerPayment.amount) || 0;
      if (engineer && amount > 0) {
        if (!item.engineers.includes(engineer)) item.engineers.push(engineer);
        item.engineerPayments.push({
          engineer,
          amount,
          paidAt: body.addEngineerPayment.paidAt
            ? new Date(body.addEngineerPayment.paidAt)
            : new Date(),
        });
      }
    }
    // remove engineer payment by index
    if (typeof body.removeEngineerPayment === 'number') {
      item.engineerPayments.splice(body.removeEngineerPayment, 1);
    }

    await item.save();
    return NextResponse.json(item);
  } catch (err) {
    return errorResponse(err, 'Failed to update project');
  }
}

export async function DELETE(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id } = await params;
    await connectDB();
    const item = await ClientProject.findByIdAndDelete(id);
    if (!item) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err, 'Failed to delete project');
  }
}
