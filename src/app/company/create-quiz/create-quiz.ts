import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Api } from '../../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Choice {
  choice: string;
  correct: boolean;
}

interface QuestionForm {
  question: string;
  choices: Choice[];
}

interface SavedQuestion {
  question_id: number;
  question: string;
  choices: any[];
}

@Component({
  selector: 'app-create-quiz',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create-quiz.html',
  styleUrl: './create-quiz.scss',
})
export class CreateQuiz implements OnInit {

  postId: string = '';
  isLoading = false;
  errorMsg = '';

  // คำถามที่บันทึกแล้ว
  savedQuestions: SavedQuestion[] = [];

  // ฟอร์มคำถามใหม่
  newQuestion: QuestionForm = this.emptyQuestion();

  // สถานะ edit
  editingId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: Api,
    private cdr: ChangeDetectorRef // Inject ไว้แล้ว
  ) { }

  ngOnInit() {
    this.postId = this.route.snapshot.paramMap.get('post_id') || '';
    if (this.postId) this.loadQuestions();
  }

  emptyQuestion(): QuestionForm {
    return {
      question: '',
      choices: [
        { choice: '', correct: false },
        { choice: '', correct: false },
        { choice: '', correct: false },
        { choice: '', correct: false },
      ]
    };
  }

  loadQuestions() {
    this.api.getQuestionsByPost(this.postId).subscribe({
      next: (res: any) => {
        this.savedQuestions = res;
        this.cdr.detectChanges(); // สั่งอัปเดต UI
      },
      error: () => { }
    });
  }

  // เซ็ตตัวเลือกที่ถูกต้อง (radio behavior)
  setCorrect(index: number) {
    this.newQuestion.choices.forEach((c, i) => c.correct = (i === index));
    this.cdr.detectChanges(); // เพิ่มตรงนี้: บังคับให้ UI เปลี่ยนสีและโชว์ปุ่มถูกทันที
  }

  addChoice() {
    if (this.newQuestion.choices.length < 6) {
      this.newQuestion.choices.push({ choice: '', correct: false });
      this.cdr.detectChanges(); // เพิ่มตรงนี้: อัปเดต UI ทันทีที่เพิ่มช่อง
    }
  }

  removeChoice(index: number) {
    if (this.newQuestion.choices.length > 2) {
      this.newQuestion.choices.splice(index, 1);
      this.cdr.detectChanges(); // เพิ่มตรงนี้: อัปเดต UI ทันทีที่ลบช่อง
    }
  }

  saveQuestion() {
    this.errorMsg = '';
    if (!this.newQuestion.question.trim()) { this.errorMsg = 'กรุณากรอกคำถาม'; return; }
    if (this.newQuestion.choices.some(c => !c.choice.trim())) { this.errorMsg = 'กรุณากรอกตัวเลือกให้ครบ'; return; }
    if (!this.newQuestion.choices.some(c => c.correct)) { this.errorMsg = 'กรุณาเลือกคำตอบที่ถูกต้อง 1 ข้อ'; return; }

    this.isLoading = true;
    this.cdr.detectChanges(); // สั่งอัปเดตสถานะปุ่มโหลด

    if (this.editingId !== null) {
      // อัปเดต
      this.api.updateQuestion(this.editingId, this.newQuestion).subscribe({
        next: () => {
          this.isLoading = false;
          this.editingId = null;
          this.newQuestion = this.emptyQuestion();
          this.loadQuestions(); // loadQuestions มี detectChanges อยู่แล้ว
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMsg = err.error?.message || 'เกิดข้อผิดพลาด';
          this.cdr.detectChanges();
        }
      });
    } else {
      // เพิ่มใหม่
      this.api.addQuestion({ post_id: this.postId, ...this.newQuestion }).subscribe({
        next: () => {
          this.isLoading = false;
          this.newQuestion = this.emptyQuestion();
          this.loadQuestions();
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMsg = err.error?.message || 'เกิดข้อผิดพลาด';
          this.cdr.detectChanges();
        }
      });
    }
  }

  startEdit(q: SavedQuestion) {
    this.editingId = q.question_id;
    this.newQuestion = {
      question: q.question,
      choices: q.choices.map(c => ({ choice: c.choice, correct: !!c.correct }))
    };
    this.cdr.detectChanges(); // อัปเดต UI เมื่อกดแก้ไข
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId = null;
    this.newQuestion = this.emptyQuestion();
    this.errorMsg = '';
    this.cdr.detectChanges(); // อัปเดต UI เมื่อกดยกเลิก
  }

  deleteQuestion(id: number) {
    if (!confirm('ลบคำถามนี้?')) return;
    this.api.deleteQuestion(id).subscribe({
      next: () => this.loadQuestions(),
      error: () => alert('ลบไม่สำเร็จ')
    });
  }

  finish() {
    this.router.navigate(['/company/profile']);
  }

  skipQuestions() {
    if (confirm('ข้ามการสร้างคำถาม? โพสต์งานถูกบันทึกแล้ว')) {
      this.router.navigate(['/company/profile']);
    }
  }
}
