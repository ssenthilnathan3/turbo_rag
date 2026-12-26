from setuptools import setup, find_packages

with open("requirements.txt") as f:
	install_requires = f.read().strip().split("\n")

# get version from __version__ variable in turbo_rag/__init__.py
from turbo_rag import __version__ as version

setup(
	name="turbo_rag",
	version=version,
	description="Lightweight, self-hosted semantic search and RAG for Frappe",
	author="Senthilnathan",
	author_email="ssenthil1490@gmail.com",
	url="https://github.com/ssenthilnathan3/turbo_rag",
	license="MIT",
	packages=find_packages(),
	zip_safe=False,
	include_package_data=True,
	install_requires=install_requires,
	python_requires=">=3.10",
)
