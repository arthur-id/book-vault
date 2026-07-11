import supabase from '../config/supabase.js';

export const getAll = async (req, res) => {
  try {
    const { search } = req.query;
    let query = supabase.from('members').select('*');

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,address.ilike.%${search}%`
      );
    }

    const { data: members, error } = await query.order('id', { ascending: false });
    if (error) throw error;

    res.json({ members });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ message: 'Gagal mengambil data anggota.' });
  }
};

export const getById = async (req, res) => {
  try {
    const { data: member, error } = await supabase
      .from('members')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!member) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    res.json({ member });
  } catch (error) {
    console.error('Get member error:', error);
    res.status(500).json({ message: 'Gagal mengambil data anggota.' });
  }
};

export const create = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Nama dan email harus diisi.' });
    }

    const { data: existing } = await supabase
      .from('members')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar sebagai anggota.' });
    }

    const { data, error } = await supabase
      .from('members')
      .insert({ name, email, phone: phone || null, address: address || null })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ message: 'Anggota berhasil ditambahkan.', id: data.id });
  } catch (error) {
    console.error('Create member error:', error);
    res.status(500).json({ message: 'Gagal menambahkan anggota.' });
  }
};

export const update = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabase
      .from('members')
      .select('*')
      .eq('id', id)
      .single();

    if (!existing) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    const { error } = await supabase
      .from('members')
      .update({
        name: name || existing.name,
        email: email || existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        address: address !== undefined ? address : existing.address,
      })
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Anggota berhasil diperbarui.' });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({ message: 'Gagal memperbarui anggota.' });
  }
};

export const remove = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('members')
      .delete()
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    if (data.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    res.json({ message: 'Anggota berhasil dihapus.' });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(500).json({ message: 'Gagal menghapus anggota.' });
  }
};
