import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

describe('Content Claims Linter Canary Tests', () => {
  const canaryFilePath = path.resolve(process.cwd(), 'src', 'canary-claims-test-temp.ts');

  function cleanup() {
    if (fs.existsSync(canaryFilePath)) {
      try {
        fs.unlinkSync(canaryFilePath);
      } catch {
        // ignore
      }
    }
  }

  function runLinter() {
    execSync('node scripts/check-content-claims.mjs src', {
      stdio: 'pipe',
      encoding: 'utf8',
    });
  }

  it('fails when an immediate claim ("anında masa rezervasyonu") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "anında masa rezervasyonu";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when absolute elimination claim ("Telefon trafiğini bitiren") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "Telefon trafiğini bitiren altyapı";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when absolute cost claim ("Baskı maliyetini sıfırlayan") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "Baskı maliyetini sıfırlayan çözüm";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when unverified metric ("Aktif & Hızlı") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "Durum: Aktif & Hızlı";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when unverified integration ("SEO & Google Haritalar Uyumlu") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "SEO & Google Haritalar Uyumlu web sitesi";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when unverified 24/7 human support promise ("7/24 canlı destek") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "Müşterilerimize 7/24 canlı destek sağlıyoruz";\n', 'utf8');
      expect(() => runLinter()).toThrow();
    } finally {
      cleanup();
    }
  });
});
