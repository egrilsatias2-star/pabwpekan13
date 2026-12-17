import { Dependencies, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Loan } from './loan.entity';
import { Book } from '../books/book.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            judul: loan.book.judul,
            penulis: loan.book.penulis,
            penerbit: loan.book.penerbit,
            tahun_terbit: loan.book.tahun_terbit,
            stok: loan.book.stok,
          }
        : null,
    };
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin atas peminjaman ini');
    }
    return loan;
  }

  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwnedLoan(id, userId));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({ where: { id: Number(data.book_id) } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    if (book.stok <= 0) throw new ForbiddenException('Stok buku habis');

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: data.tanggal_pinjam,
        tanggal_kembali: data.tanggal_kembali ?? null,
        status: data.status,
      }),
    );
    if (data.status !== 'Dikembalikan') {
      book.stok -= 1;
      await this.booksRepository.save(book);
    }
    return this.findOne(loan.id, userId);
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    const previousStatus = loan.status;

    if (data.tanggal_kembali !== undefined) loan.tanggal_kembali = data.tanggal_kembali;
    if (data.status !== undefined) loan.status = data.status;

    await this.loansRepository.save(loan);

    if (previousStatus !== 'Dikembalikan' && loan.status === 'Dikembalikan') {
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stok += 1;
        await this.booksRepository.save(book);
      }
    }
    return this.findOne(loan.id, userId);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    if (loan.status !== 'Dikembalikan') {
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stok += 1;
        await this.booksRepository.save(book);
      }
    }
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
