import { db, MilestoneRow } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';

export class JourneyService {
  public static getMilestones() {
    const sorted = [...db.schema.milestones].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return sorted.map((m) => {
      const creator = db.schema.users.find((u) => u.id === m.created_by);
      return {
        ...m,
        created_by_name: creator ? creator.name : 'Nadyaka & Ara',
      };
    });
  }

  public static addMilestone(
    data: {
      title: string;
      description: string;
      date: string;
      amount?: number | null;
      image_url?: string | null;
    },
    userId: string,
    userName: string
  ) {
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Judul milestone wajib diisi.');
    }
    if (!data.date) {
      throw new Error('Tanggal milestone wajib diisi.');
    }

    const now = new Date().toISOString();
    const newMs: MilestoneRow = {
      id: db.generateId(),
      title: data.title.trim(),
      description: data.description ? data.description.trim() : '',
      date: data.date,
      amount: data.amount ? Number(data.amount) : null,
      type: 'MANUAL',
      image_url: data.image_url || null,
      created_by: userId,
      created_at: now,
    };

    db.schema.milestones.push(newMs);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'CREATE_MILESTONE',
      entity_type: 'JOURNEY_MILESTONE',
      entity_id: newMs.id,
      details: { title: newMs.title, date: newMs.date },
    });

    return newMs;
  }

  public static deleteMilestone(id: string, userId: string, userName: string) {
    const idx = db.schema.milestones.findIndex((m) => m.id === id);
    if (idx === -1) {
      throw new Error('Milestone tidak ditemukan.');
    }

    const removed = db.schema.milestones[idx];
    db.schema.milestones.splice(idx, 1);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'DELETE_MILESTONE',
      entity_type: 'JOURNEY_MILESTONE',
      entity_id: id,
      details: { title: removed.title },
    });

    return { success: true, message: 'Milestone berhasil dihapus.' };
  }
}
