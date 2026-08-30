import { db, NoteRow } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';

export class NoteService {
  public static getNotes() {
    const list = [...db.schema.notes].sort((a, b) => {
      if (b.is_pinned !== a.is_pinned) {
        return b.is_pinned - a.is_pinned;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return list.map((n) => {
      const user = db.schema.users.find((u) => u.id === n.user_id);
      return {
        ...n,
        user_name: user ? user.name : 'Unknown',
        user_avatar_color: user ? user.avatar_color : 'bg-slate-400 text-white',
        user_initial: user ? user.avatar_initial : '?',
      };
    });
  }

  public static createNote(
    data: { title?: string; content: string; is_pinned?: boolean },
    userId: string,
    userName: string
  ) {
    if (!data.content || data.content.trim().length === 0) {
      throw new Error('Isi catatan tidak boleh kosong.');
    }

    const now = new Date().toISOString();
    const newNote: NoteRow = {
      id: db.generateId(),
      user_id: userId,
      title: data.title ? data.title.trim() : undefined,
      content: data.content.trim(),
      is_pinned: data.is_pinned ? 1 : 0,
      created_at: now,
      updated_at: now,
    };

    db.schema.notes.push(newNote);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'CREATE_NOTE',
      entity_type: 'NOTE',
      entity_id: newNote.id,
      details: { title: newNote.title },
    });

    return newNote;
  }

  public static updateNote(
    id: string,
    data: { title?: string; content?: string; is_pinned?: boolean },
    userId: string,
    userName: string
  ) {
    const note = db.schema.notes.find((n) => n.id === id);
    if (!note) {
      throw new Error('Catatan tidak ditemukan.');
    }

    if (data.title !== undefined) note.title = data.title.trim();
    if (data.content !== undefined) {
      if (!data.content.trim()) throw new Error('Isi catatan tidak boleh kosong.');
      note.content = data.content.trim();
    }
    if (data.is_pinned !== undefined) note.is_pinned = data.is_pinned ? 1 : 0;

    note.updated_at = new Date().toISOString();
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'EDIT_NOTE',
      entity_type: 'NOTE',
      entity_id: note.id,
      details: { title: note.title },
    });

    return note;
  }

  public static deleteNote(id: string, userId: string, userName: string) {
    const idx = db.schema.notes.findIndex((n) => n.id === id);
    if (idx === -1) {
      throw new Error('Catatan tidak ditemukan.');
    }

    const removed = db.schema.notes[idx];
    db.schema.notes.splice(idx, 1);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'DELETE_NOTE',
      entity_type: 'NOTE',
      entity_id: id,
      details: { title: removed.title },
    });

    return { success: true, message: 'Catatan berhasil dihapus.' };
  }
}
